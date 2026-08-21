from sqlalchemy.orm import Session

from models.warehouse import Warehouse
from schemas.warehouse_schema import WarehouseCreate
from services.base_service import BaseService


class WarehouseService(BaseService):
    model = Warehouse

    @staticmethod
    def create(db: Session, warehouse: WarehouseCreate):
        obj = Warehouse(**warehouse.model_dump())
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj

    create_warehouse = create

    @classmethod
    def get_all_warehouses(cls, db: Session):
        return cls.get_all(db)

    @classmethod
    def get_warehouse_by_id(cls, db: Session, warehouse_id: int):
        return cls.get_by_id(db, warehouse_id)
