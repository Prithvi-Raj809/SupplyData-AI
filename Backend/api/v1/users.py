from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db

from services.user_service import UserService

from schemas.user_schema import (
    UserCreate,
    UserResponse
)

router = APIRouter(prefix="/users",tags=["Users"])


@router.post("/", response_model=UserResponse)
def create_user(user: UserCreate,db: Session = Depends(get_db)):
    return UserService.create(db, user)


@router.get("/", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):
    return UserService.get_all(db)


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int,db: Session = Depends(get_db)):
    return UserService.get_by_id(db, user_id)