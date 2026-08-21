from sqlalchemy.orm import Session

from models.user import User
from schemas.user_schema import UserCreate


class UserService:

    @staticmethod
    def create(db: Session, user: UserCreate):
        new_user = User(
            name=user.name,
            email=user.email,
            password=user.password,
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user

    @staticmethod
    def get_all(db: Session):
        return db.query(User).all()

    @staticmethod
    def get_by_id(db: Session, user_id: int):
        return (
            db.query(User)
            .filter(User.id == user_id)
            .first()
        )