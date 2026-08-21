from enum import Enum

from sqlalchemy import String, Float, Enum as SqlEnum
from sqlalchemy.orm import relationship, Mapped, mapped_column

from models.base import BaseModel


class OrderStatus(str, Enum):
    CREATED = "CREATED"
    RESERVED = "RESERVED"
    READY_FOR_SHIPMENT = "READY_FOR_SHIPMENT"
    SHIPPED = "SHIPPED"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"


class Order(BaseModel):

    __tablename__ = "orders"

    customer_name: Mapped[str] = mapped_column(
        String(100)
    )

    status: Mapped[OrderStatus] = mapped_column(
        SqlEnum(OrderStatus),
        default=OrderStatus.CREATED
    )

    total_amount: Mapped[float] = mapped_column(
        Float,
        default=0
    )

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )

    shipment = relationship(
        "Shipment",
        back_populates="order",
        uselist=False
    )