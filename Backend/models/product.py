from sqlalchemy import String, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from models.base import BaseModel


class Product(BaseModel):
    __tablename__ = "products"

    sku: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    category: Mapped[str] = mapped_column(
        String(100)
    )

    price: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    weight: Mapped[float] = mapped_column(
        Float,
        default=0
    )

    # Relationships
    inventory = relationship(
        "Inventory",
        back_populates="product"
    )

    order_items = relationship(
        "OrderItem",
        back_populates="product"
    )