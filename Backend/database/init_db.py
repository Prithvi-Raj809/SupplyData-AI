from database.connection import engine
from models import *
from models.base import Base

Base.metadata.create_all(bind=engine)

print("Database tables created successfully.")