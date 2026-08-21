from sqlalchemy import ForeignKey, Integer, Float
from sqlalchemy.orm import relationship, Mapped, mapped_column

from models.base import BaseModel


class OrderItem(BaseModel):

    __tablename__ = "order_items"

    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id")
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id")
    )

    quantity: Mapped[int] = mapped_column(
        Integer
    )

    price: Mapped[float] = mapped_column(
        Float
    )

    order = relationship(
        "Order",
        back_populates="items"
    )

    product = relationship(
        "Product",
        back_populates="order_items"
    )