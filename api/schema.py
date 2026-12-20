from sqlalchemy import *
metadata=MetaData()
tables={}
spec="""roles name
users email password_hash role_id
sessions user_id expires
leads name mobile whatsapp email business industry city website package budget features callback description consent source attribution stage user_id
lead_notes lead_id note
lead_activities lead_id event
follow_ups lead_id due status
clients name mobile lead_id
projects client_id name status due
project_milestones project_id name due status
services slug description
packages name amount
package_features package_id feature
portfolio_projects name url photo features
testimonials name business photo review rating url
quotations client_id due
quotation_items quotation_id name amount
invoices client_id due
invoice_items invoice_id name amount
payments invoice_id amount
maintenance_contracts client_id name due amount
domains client_id name due
hosting_plans client_id name due
blog_posts slug title body
team name position photo bio
website_settings name value
audit_logs user_id event"""
public='services packages package_features portfolio_projects testimonials blog_posts team website_settings'.split()
refs={}
for line in spec.splitlines():
    name,*fields=line.split()
    cols=[Column('id',String(80),primary_key=True),Column('created',DateTime,server_default=func.now(),index=True),Column('updated',DateTime,server_default=func.now(),onupdate=func.now())]
    for f in fields:
        fk=f.endswith('_id')
        if fk: refs[f]=f[:-3]+'s'
        typ=String(80) if fk else Numeric(14,2) if f=='amount' else Date if f=='due' else DateTime if f=='expires' else Integer if f=='rating' else Text
        cols.append(Column(f,typ,*([ForeignKey(refs[f]+'.id')] if fk else []),index=fk or f in ('mobile','stage','due'),unique=f=='slug' or (name,f) in [('users','email'),('roles','name'),('website_settings','name'),('packages','name')],nullable=(name=='leads' and f in ['user_id','website','attribution']) or (name=='clients' and f=='lead_id')))
    if 'amount' in fields:cols.append(CheckConstraint('amount >= 0'))
    tables[name]=Table(name,metadata,*cols)
