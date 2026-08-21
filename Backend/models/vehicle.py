from sqlalchemy import String, Integer, Float
from sqlalchemy.orm import relationship, Mapped, mapped_column

from models.base import BaseModel


class Vehicle(BaseModel):

    __tablename__ = "vehicles"

    vehicle_number: Mapped[str] = mapped_column(
        String(30),
        unique=True
    )

    driver_name: Mapped[str] = mapped_column(
        String(100)
    )

    driver_phone: Mapped[str] = mapped_column(
        String(10),
        nullable=True
    )

    capacity: Mapped[int] = mapped_column(
        Integer
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="DATA NOT AVAILABLE"
    )

    fuel: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    fastag_balance: Mapped[float] = mapped_column(
        Float,
        default=0.0
    )

    speed: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    latitude: Mapped[float] = mapped_column(
        Float,
        default=0.0
    )

    longitude: Mapped[float] = mapped_column(
        Float,
        default=0.0
    )

    destination: Mapped[str] = mapped_column(
        String(255),
        nullable=True
    )

    cargo: Mapped[str] = mapped_column(
        String(255),
        nullable=True
    )

    distance_left: Mapped[float] = mapped_column(
        Float,
        default=0
    )

    eta: Mapped[str] = mapped_column(
        String(50),
        nullable=True
    )

    shipments = relationship(
        "Shipment",
        back_populates="vehicle"
    )