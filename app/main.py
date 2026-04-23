from fastapi import FastAPI
from app.database import engine, Base
from app.routers import todo, auth

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(auth.router)
app.include_router(todo.router)


@app.get("/")
def read_root():
    return {"message": "Todo API is running"}