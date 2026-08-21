from sqlalchemy.orm import Session

from models.inventory import Inventory


class WarehouseTool:

    @staticmethod
    def best_warehouse(
        db: Session,
        product_id: int
    ):

        return db.query(Inventory)\
            .filter(
                Inventory.product_id == product_id
            )\
            .order_by(
                Inventory.available_quantity.desc()
            )\
            .first()