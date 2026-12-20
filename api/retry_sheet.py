import sys
from .main import engine, tables, select, sheets

if __name__ == '__main__':
    leads = tables['leads']
    if not sheets.configured():
        raise SystemExit('Google Sheets authorization missing')
    query = select(leads)
    if sys.argv[1] == '--backfill':
        query = query.where(leads.c.name != 'QA sample', leads.c.consent == 'yes',
                            leads.c.source.notin_(['Manual','CSV'])).order_by(leads.c.created)
    else:
        query = query.where(leads.c.id == sys.argv[1])
    with engine.connect() as connection:
        records = connection.execute(query).mappings().all()
    for record in records:
        if not sheets.sync(record):
            raise SystemExit('Could not sync enquiry')
    print('Confirmed records:',len(records))
