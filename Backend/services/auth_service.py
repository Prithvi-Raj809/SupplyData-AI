from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.user import User
from schemas.auth_schema import RegisterRequest
from core.security import (
    hash_password,
    verify_password,
    create_access_token,
)


class AuthService:

    @staticmethod
    def register(db: Session, user: RegisterRequest):

        if db.query(User).filter(User.username == user.username).first():
            raise HTTPException(
                status_code=400,
                detail="Username already exists",
            )

        if db.query(User).filter(User.email == user.email).first():
            raise HTTPException(
                status_code=400,
                detail="Email already exists",
            )

        new_user = User(
            full_name=user.full_name,
            username=user.username,
            email=user.email,
            password=hash_password(user.password),
            role="user",
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {
            "message": "Registration successful"
        }

    @staticmethod
    def register_admin(db: Session, user: RegisterRequest):

        if db.query(User).filter(User.username == user.username).first():
            raise HTTPException(
                status_code=400,
                detail="Username already exists",
            )

        if db.query(User).filter(User.email == user.email).first():
            raise HTTPException(
                status_code=400,
                detail="Email already exists",
            )

        new_user = User(
            full_name=user.full_name,
            username=user.username,
            email=user.email,
            password=hash_password(user.password),
            role="admin",
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {
            "message": "Admin registration successful"
        }

    @staticmethod
    def login(
        db: Session,
        username: str,
        password: str,
    ):

        user = (
            db.query(User)
            .filter(User.username == username)
            .first()
        )

        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid username or password",
            )

        if not verify_password(
            password,
            user.password,
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid username or password",
            )

        token = create_access_token(
            {
                "sub": user.username,
                "role": user.role,
            }
        )

        return {
            "access_token": token,
            "token_type": "bearer",
            "role": user.role,
            "username": user.username,
            "full_name": user.full_name,
        }