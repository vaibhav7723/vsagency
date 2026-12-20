from .schema import *
from . import sheets, workbook
import os, secrets, datetime as dt, smtplib, logging, io, getpass, sys
from email.message import EmailMessage
from decimal import Decimal,InvalidOperation
from dotenv import load_dotenv
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import FastAPI, Request, Response, HTTPException, BackgroundTasks, Depends
from pydantic import BaseModel,EmailStr,Field,ConfigDict,field_validator
from sqlalchemy.exc import IntegrityError
from slowapi import Limiter,_rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from openpyxl import Workbook
load_dotenv()
engine=create_engine(os.environ['DATABASE_URL'],pool_pre_ping=True)
app=FastAPI()
limiter=Limiter(key_func=get_remote_address)
app.state.limiter=limiter
app.add_exception_handler(RateLimitExceeded,_rate_limit_exceeded_handler)
ph=PasswordHasher()
stages='New Lead|Contacted|Interested|Demo Scheduled|Demo Completed|Quotation Sent|Negotiation|Converted|Lost'.split('|')
def put(c,key,**data):
    uid=secrets.token_hex(16)
    c.execute(tables[key].insert().values(id=uid,**data))
    return uid
def rows(c,key):
    return [dict(x) for x in c.execute(select(tables[key]).order_by(tables[key].c.created.desc())).mappings()]
@app.middleware('http')
async def guard(request:Request,call_next):
    if request.method!='GET' and (request.headers.get('origin') not in [None,os.environ.get('SITE_URL')] or request.headers.get('content-type')!='application/json'):
        return Response(status_code=403)
    if int(request.headers.get('content-length',0))>64000:return Response(status_code=413)
    r=await call_next(request)
    r.headers['Cache-Control']='no-store'
    return r
@app.get('/api/public')
def content():
    with engine.connect() as c:return {k:rows(c,k) for k in public}
class Login(BaseModel):
    email:EmailStr
    password:str
@app.post('/api/login')
@limiter.limit('6/minute')
def login(request:Request,data:Login,response:Response):
    u=tables['users']
    with engine.begin() as c:
        a=c.execute(select(u).where(u.c.email==data.email)).first()
        if not a:raise HTTPException(401)
        try:ph.verify(a.password_hash,data.password)
        except VerifyMismatchError:raise HTTPException(401)
        token=secrets.token_hex(32)
        c.execute(tables['sessions'].insert().values(id=token,user_id=a.id,expires=dt.datetime.now(dt.UTC).replace(tzinfo=None)+dt.timedelta(hours=8)))
        response.set_cookie('session',token,secure=True,httponly=True,samesite='strict',max_age=28800)
        put(c,'audit_logs',user_id=a.id,event='Login')
    return True
def auth(request:Request):
    s,u,r=[tables[k] for k in ['sessions','users','roles']]
    with engine.connect() as c:
        a=c.execute(select(u.c.id,r.c.name).select_from(s.join(u).join(r)).where(s.c.id==request.cookies.get('session'),s.c.expires>dt.datetime.now(dt.UTC).replace(tzinfo=None))).first()
        if not a or a.name not in ['admin','sales']:raise HTTPException(401)
        return a
@app.post('/api/logout')
def logout(request:Request,response:Response):
    with engine.begin() as c:c.execute(tables['sessions'].delete().where(tables['sessions'].c.id==request.cookies.get('session')))
    response.delete_cookie('session')
optional_lead_fields = ('email','business','industry','package','features','callback','description')
class Lead(BaseModel):
    model_config=ConfigDict(str_strip_whitespace=True,str_min_length=1,str_max_length=2000)
    name:str
    mobile:str=Field(pattern=r'^\+?\d{10,15}$')
    whatsapp:str=Field(pattern=r'^\+?\d{10,15}$')
    email:EmailStr|None=None
    business:str|None=None
    industry:str|None=None
    city:str
    website:str|None=None
    package:str|None=None
    budget:str
    features:str|None=None
    callback:str|None=None
    description:str|None=None
    consent:bool
    source:str="Direct"
    attribution:str|None=None
    trap:str|None=None

    @field_validator(*optional_lead_fields, 'website', 'attribution', 'trap', mode='before')
    @classmethod
    def blank_to_none(cls, value):
        return None if isinstance(value,str) and not value.strip() else value

    def storage(self):
        values=self.model_dump(exclude={'trap','consent'})
        for field in optional_lead_fields:
            values[field]=values[field] or ''
        return values

def notify(data,uid):
    for addr,body in [(os.getenv('ADMIN_EMAIL'),str(data)),(data['email'],'Thank you for contacting VS Agency. We received your enquiry.')]:
        if not addr:continue
        try:
            msg=EmailMessage()
            msg['From']=os.environ['SMTP_FROM']
            msg['To']=addr
            msg['Subject']='VS Agency enquiry '+uid
            msg.set_content(body)
            with smtplib.SMTP_SSL(os.environ['SMTP_HOST'],465,timeout=10) as smtp:
                smtp.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD'])
                smtp.send_message(msg)
        except Exception:logging.exception('Notification failed %s',uid)
@app.post('/api/leads')
@limiter.limit('10/minute')
def enquiry(request:Request,data:Lead,tasks:BackgroundTasks):
    if data.trap or not data.consent or (data.website and not data.website.startswith(('https://','http://'))):raise HTTPException(422)
    d=data.storage()
    with engine.begin() as c:
        uid=put(c,'leads',**d,consent='yes',stage=stages[0])
        put(c,'lead_activities',lead_id=uid,event='Created via '+data.source)
        record=dict(c.execute(select(tables['leads']).where(tables['leads'].c.id==uid)).mappings().one())
    if filename := os.getenv('ENQUIRY_WORKBOOK'):
        try:
            workbook.append(filename, record)
        except Exception:
            logging.exception('Excel write failed for %s', uid)
    if sheets.configured():
        tasks.add_task(sheets.sync,record)
    enabled=all(os.getenv(k) for k in 'ADMIN_EMAIL SMTP_FROM SMTP_USER SMTP_HOST SMTP_PASSWORD'.split())
    if enabled:tasks.add_task(notify,d,uid)
    return {'id':uid,'email':'queued' if enabled else 'unconfigured'}
def allowed(a):
    return [k for k in tables if k not in ('users','roles','sessions')] if a.name=='admin' else ['leads','lead_notes','lead_activities','follow_ups','clients']
@app.get('/api/admin')
def dashboard(a=Depends(auth)):
    with engine.connect() as c:
        return dict(records={k:rows(c,k) for k in allowed(a)},users=[dict(id=u.id,email=u.email) for u in rows_as_users(c)],fields={k:list(tables[k].c.keys())[3:] for k in allowed(a)},stages=stages,refs=refs)
def rows_as_users(c):return c.execute(select(tables['users'].c.id,tables['users'].c.email))
@app.post('/api/admin/{key}')
def save(key:str,data:dict,a=Depends(auth)):
    if key not in allowed(a) or key in ('audit_logs','lead_activities'):raise HTTPException(403)
    t=tables[key]
    uid=data.pop('id',None)
    try:
        with engine.begin() as c:
            old=c.execute(select(t).where(t.c.id==uid)).mappings().first() if uid else {}
            if old is None:raise HTTPException(404)
            if data=={'remove':True} and uid and a.name=='admin':
                c.execute(t.delete().where(t.c.id==uid))
            else:
                if key=='leads' and not uid:raise HTTPException(422)
                for f,v in data.items():
                    if f not in list(t.c.keys())[3:] or not isinstance(v,str) or len(v)>10000:raise ValueError()
                    v=v.strip()
                    if not v and key=='leads' and f in optional_lead_fields:data[f]='';continue
                    if not v and t.c[f].nullable:data[f]=None;continue
                    if not v or f in ('photo','url') and not v.startswith('https://'):raise ValueError()
                    if f=='stage' and v not in stages:raise ValueError()
                    if f=='rating' and not 1<=int(v)<=5:raise ValueError()
                    if f=='amount' and (not Decimal(v).is_finite() or not 0<=Decimal(v)<10**12 or Decimal(v).as_tuple().exponent < -2):raise ValueError()
                    data[f]=dt.date.fromisoformat(v) if f=='due' else v
                if uid:
                    if not data:raise ValueError()
                    c.execute(t.update().where(t.c.id==uid).values(**data))
                else:uid=put(c,key,**data)
                if key=='leads':put(c,'lead_activities',lead_id=uid,event='Updated '+str(data))
            put(c,'audit_logs',user_id=a.id,event=key+' '+uid+' '+','.join(data))
            return uid
    except (ValueError,InvalidOperation,IntegrityError):raise HTTPException(422,'Check required fields, duplicates and references')
@app.get('/api/export')
def export(a=Depends(auth)):
    w=Workbook()
    w.active.append(list(tables['leads'].c.keys()))
    with engine.connect() as c:
        for row in rows(c,'leads'):
            w.active.append([("'"+str(v)) if str(v).startswith('=') else v for v in row.values()])
    b=io.BytesIO()
    w.save(b)
    return Response(b.getvalue(),headers={'Content-Disposition':'attachment; filename=leads.xlsx'})
if __name__=='__main__':
    with engine.begin() as c:
        role=sys.argv[2] if len(sys.argv)>2 else 'admin'
        roles=tables['roles']
        rid=c.scalar(select(roles.c.id).where(roles.c.name==role)) or put(c,'roles',name=role)
        pw=getpass.getpass('Password (14+ characters) ')
        if len(pw)<14:raise ValueError('Password too short')
        put(c,'users',email=sys.argv[1],password_hash=ph.hash(pw),role_id=rid)

@app.post('/api/import')
def import_csv(data:dict,a=Depends(auth)):
    import csv
    reader=csv.DictReader(io.StringIO(data.get('csv','')))
    count=0
    with engine.begin() as c:
        for i,row in enumerate(reader,2):
            try:
                row['source']='CSV'
                if not row.get('website'):row.pop('website',None)
                lead=Lead(**row)
                if not lead.consent:raise ValueError()
                d=lead.storage()
                put(c,'leads',**d,consent='yes',stage=stages[0])
                count+=1
            except (ValueError,TypeError):raise HTTPException(422,'Invalid CSV row '+str(i))
        put(c,'audit_logs',user_id=a.id,event=f'Imported {count} leads')
    return count
