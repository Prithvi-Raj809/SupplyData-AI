from sqlalchemy.orm import Session


class BaseService:

    model = None

    @classmethod
    def get_all(cls, db: Session):
        return db.query(cls.model).all()

    @classmethod
    def get_by_id(cls, db: Session, obj_id: int):
        return db.query(cls.model).filter(
            cls.model.id == obj_id
        ).first()

    @classmethod
    def delete(cls, db: Session, obj_id: int):

        obj = cls.get_by_id(db, obj_id)

        if obj:

            db.delete(obj)

            db.commit()

        return obj