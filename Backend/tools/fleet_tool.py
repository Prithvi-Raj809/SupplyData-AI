from sqlalchemy.orm import Session

from models.vehicle import Vehicle


class FleetTool:

    @staticmethod
    def assign_vehicle(db: Session, required_capacity: int) -> Vehicle | None:
        return (
            db.query(Vehicle)
            .filter(
                Vehicle.status == "AVAILABLE",
                Vehicle.capacity >= required_capacity,
            )
            .order_by(Vehicle.capacity.asc())
            .first()
        )
