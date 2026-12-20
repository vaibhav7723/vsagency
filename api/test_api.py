import os,tempfile
os.environ['DATABASE_URL']='sqlite:///'+tempfile.mktemp()
os.environ["ENQUIRY_WORKBOOK"]=""
os.environ["GOOGLE_APPLICATION_CREDENTIALS"]=""
os.environ["SMTP_HOST"]=""
os.environ['SHEETS_WEB_APP_URL']=''
from .main import *
from fastapi.testclient import TestClient
def test_flow(monkeypatch):
    sent = []
    monkeypatch.setenv("GOOGLE_APPLICATION_CREDENTIALS", "mock")
    monkeypatch.setattr(sheets, "sync", sent.append)
    metadata.create_all(engine)
    client=TestClient(app,base_url='https://testserver')
    assert client.get('/api/admin').status_code==401
    d=dict.fromkeys(Lead.model_fields,'demo')
    d.update(email='user@example.org',mobile='9876543210',whatsapp='9876543210',consent=False,website=None,trap=None)
    assert client.post('/api/leads',json=d).status_code==422
    d['consent']=True
    uid=client.post('/api/leads',json=d).json()['id']
    assert sent[0]["id"] == uid and sent[0]["mobile"] == d["mobile"]
    with engine.begin() as c:
        put(c,'users',email=d['email'],password_hash=ph.hash('test'),role_id=put(c,'roles',name='admin'))
    assert client.post('/api/login',json={'email':d['email'],'password':'test'}).is_success
    assert client.post('/api/admin/leads',json={'id':uid,'stage':'Converted'}).is_success
    assert client.get('/api/admin').json()['records']['leads'][0]['stage']=='Converted'
    assert client.get('/api/export').is_success
    assert client.post('/api/logout',json={}).is_success
    assert client.get('/api/admin').status_code==401

def test_sheet_append_and_retry():
    from unittest.mock import Mock
    session = Mock()
    tabs = {'sheets': [{'properties': {'sheetId': 1, 'title': 'Other'}}, {'properties': {'sheetId': 0, 'title': 'Sheet1'}}]}
    results = iter([tabs, {}, {}, {}, {}, tabs,
                    {'values': [sheets.HEADERS]}, {'values': [['abc']]}])
    session.request.side_effect = lambda *args, **kwargs: Mock(json=lambda: next(results))
    record = dict.fromkeys(sheets.FIELDS, '')
    record.update(id='abc', mobile='+910000000000', name='=literal')
    sheets.write_row(session, record)
    call = session.request.call_args
    assert call.args[1].endswith('%27Sheet1%27%21A:R:append')
    assert call.kwargs['params']['valueInputOption'] == 'RAW'
    assert call.kwargs['json']['values'][0][2:4] == ['=literal', '+910000000000']
    sheets.write_row(session, record)
    assert session.request.call_args.args[0] == 'GET'

def test_minimal_contact(monkeypatch,tmp_path):
    from openpyxl import load_workbook
    metadata.create_all(engine)
    filename = tmp_path / 'contacts.xlsx'
    monkeypatch.setenv('ENQUIRY_WORKBOOK',str(filename))
    client = TestClient(app)
    payload = dict(name='Example',mobile='9876543210',whatsapp='9876543210',
                   city='Noida',budget='5000',consent=True)
    for field in ('name','mobile','whatsapp','city','budget'):
        assert client.post('/api/leads',json={**payload,field:' '}).status_code == 422
    response = client.post('/api/leads',json={**payload, **dict.fromkeys(optional_lead_fields,'')})
    assert response.status_code == 200
    sheet = load_workbook(filename).active
    assert sheet.max_row == 2 and sheet['A2'].value == response.json()['id']
    assert [sheet.cell(2,i).value for i in [3,4,5,9,12]] == [payload[k] for k in ('name','mobile','whatsapp','city','budget')]

def test_script_route(monkeypatch):
    from unittest.mock import Mock
    monkeypatch.setenv('SHEETS_WEB_APP_URL','https://script.google.com/macros/s/test/exec')
    monkeypatch.setenv('SHEETS_TOKEN','testing')
    post = Mock(return_value=Mock(status_code=302,headers={'Location':'https://script.googleusercontent.com/result'}))
    get = Mock(return_value=Mock(json=lambda: {'ok':True}))
    monkeypatch.setattr(sheets.requests,'post',post)
    monkeypatch.setattr(sheets.requests,'get',get)
    assert sheets.sync(dict.fromkeys(sheets.FIELDS,'sample'))
    assert len(post.call_args.kwargs['json']['row']) == 18
    assert 'json' not in get.call_args.kwargs
