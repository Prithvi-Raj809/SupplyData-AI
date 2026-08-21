from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.inventory import Inventory
from schemas.inventory_schema import InventoryCreate
from services.base_service import BaseService


class InventoryService(BaseService):
    model = Inventory

    @staticmethod
    def create(db: Session, inventory: InventoryCreate):
        obj = Inventory(
            warehouse_id=inventory.warehouse_id,
            product_id=inventory.product_id,
            quantity=inventory.quantity,
            reserved_quantity=0,
            available_quantity=inventory.quantity,
        )
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return obj

    @staticmethod
    def reserve_stock(db: Session, product_id: int, quantity: int, warehouse_id: int | None = None):
        query = db.query(Inventory).filter(
            Inventory.product_id == product_id,
            Inventory.available_quantity >= quantity,
        )

        if warehouse_id:
            query = query.filter(Inventory.warehouse_id == warehouse_id)

        stock = query.first()

        if not stock:
            raise HTTPException(status_code=400, detail="Insufficient stock")

        stock.available_quantity -= quantity
        stock.reserved_quantity += quantity
        db.commit()
        db.refresh(stock)
        return stock

    @staticmethod
    def total_available(db: Session, product_id: int) -> int:
        rows = db.query(Inventory).filter(Inventory.product_id == product_id).all()
        return sum(r.available_quantity for r in rows)
