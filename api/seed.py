from .main import *
with engine.begin() as c:
    for name,amount in zip(['Starter','Business','Business Plus','E-commerce','Premium 3D','Additional page','Maintenance'],[4999,9999,19999,34999,49999,1000,999]):
        if not c.scalar(select(tables['packages'].c.id).where(tables['packages'].c.name==name)):
            put(c,'packages',name=name,amount=amount)
