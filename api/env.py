from alembic import context
from api.schema import *
import os,dotenv
dotenv.load_dotenv()
with create_engine(os.environ['DATABASE_URL']).connect() as conn:
    context.configure(connection=conn,target_metadata=metadata)
    with context.begin_transaction():context.run_migrations()
