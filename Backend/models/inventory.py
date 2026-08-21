from sqlalchemy import ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from models.base import BaseModel


class Inventory(BaseModel):
    __tablename__ = "inventory"

    warehouse_id: Mapped[int] = mapped_column(
        ForeignKey("warehouses.id"),
        nullable=False
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        nullable=False
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    reserved_quantity: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    available_quantity: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    warehouse = relationship("Warehouse", back_populates="inventory")

    product = relationship("Product", back_populates="inventory")