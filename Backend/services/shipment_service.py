from sqlalchemy.orm import Session

from models.shipment import Shipment

from schemas.shipment_schema import ShipmentCreate

from services.base_service import BaseService


class ShipmentService(BaseService):

    model = Shipment

    @staticmethod
    def create(
        db: Session,
        shipment: ShipmentCreate
    ):

        obj = Shipment(**shipment.model_dump())

        db.add(obj)

        db.commit()

        db.refresh(obj)

        return obj