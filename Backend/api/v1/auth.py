from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db

from schemas.auth_schema import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    MessageResponse,
    UserResponse,
)

from services.auth_service import AuthService
from core.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/auth",tags=["Authentication"],)


@router.post("/register",response_model=MessageResponse,)
def register(request: RegisterRequest, db: Session = Depends(get_db),):
    return AuthService.register(db, request)


@router.post( "/admin/register",response_model=MessageResponse,)
def register_admin(request: RegisterRequest,db: Session = Depends(get_db),):
    return AuthService.register_admin(db, request)


@router.post("/login",response_model=TokenResponse,)
def login(request: LoginRequest,db: Session = Depends(get_db),):
    return AuthService.login(
        db,
        request.username,
        request.password,
    )


@router.get("/me",response_model=UserResponse,)
def get_me(current_user: User = Depends(get_current_user),):
    return current_user