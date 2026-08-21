import uuid

from sqlalchemy.orm import Session

from models.shipment import Shipment


class ShipmentTool:

    @staticmethod
    def create_shipment(
        db: Session,
        order_id: int,
        warehouse_id: int,
        vehicle_id: int
    ):

        shipment = Shipment(

            order_id=order_id,

            warehouse_id=warehouse_id,

            vehicle_id=vehicle_id,

            tracking_number=str(uuid.uuid4())[:10]

        )

        db.add(shipment)

        db.commit()

        db.refresh(shipment)

        return shipment