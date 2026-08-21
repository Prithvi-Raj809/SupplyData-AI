from enum import Enum

from sqlalchemy import String, Enum as SqlEnum, ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column

from models.base import BaseModel


class ShipmentStatus(str, Enum):
    CREATED = "CREATED"
    IN_TRANSIT = "IN_TRANSIT"
    DELIVERED = "DELIVERED"


class Shipment(BaseModel):

    __tablename__ = "shipments"

    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id")
    )

    warehouse_id: Mapped[int] = mapped_column(
        ForeignKey("warehouses.id")
    )

    vehicle_id: Mapped[int] = mapped_column(
        ForeignKey("vehicles.id")
    )

    tracking_number: Mapped[str] = mapped_column(
        String(100),
        unique=True
    )

    status: Mapped[ShipmentStatus] = mapped_column(
        SqlEnum(ShipmentStatus),
        default=ShipmentStatus.CREATED
    )

    order = relationship(
        "Order",
        back_populates="shipment"
    )

    warehouse = relationship("Warehouse")

    vehicle = relationship(
        "Vehicle",
        back_populates="shipments"
    )