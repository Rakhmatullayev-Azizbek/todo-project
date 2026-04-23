from sqlalchemy.orm import Session
from app.models import Todo
from app.schemas import TodoCreate, TodoUpdate


def create_todo(db: Session, todo: TodoCreate):
    new_todo = Todo(
        title=todo.title,
        description=todo.description,
        completed=todo.completed
    )
    db.add(new_todo)
    db.commit()
    db.refresh(new_todo)
    return new_todo


def get_all_todos(db: Session):
    return db.query(Todo).all()


def get_todo_by_id(db: Session, todo_id: int):
    return db.query(Todo).filter(Todo.id == todo_id).first()


def update_todo(db: Session, todo_id: int, todo_update: TodoUpdate):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()

    if todo is None:
        return None

    todo.title = todo_update.title
    todo.description = todo_update.description
    todo.completed = todo_update.completed

    db.commit()
    db.refresh(todo)
    return todo


def delete_todo(db: Session, todo_id: int):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()

    if todo is None:
        return None

    db.delete(todo)
    db.commit()
    return todo