from pydantic import BaseModel


class TodoCreate(BaseModel):
    title: str
    description: str | None = None
    completed: bool = False


class TodoUpdate(BaseModel):
    title: str
    description: str | None = None
    completed: bool


class TodoResponse(BaseModel):
    id: int
    title: str
    description: str | None = None
    completed: bool
    owner_id: int | None = None

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str