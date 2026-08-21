from sqlalchemy.orm import Session

from services.inventory_service import InventoryService


class InventoryTool:

    @staticmethod
    def check_stock(db: Session, product_id: int, quantity: int, warehouse_id: int | None = None):
        return InventoryService.reserve_stock(db, product_id, quantity, warehouse_id)
