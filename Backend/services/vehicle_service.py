from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.vehicle import Vehicle
from schemas.vehicle_schema import VehicleCreate, VehicleUpdate
from services.base_service import BaseService


class VehicleService(BaseService):

    model = Vehicle

    # -----------------------------------
    # CREATE VEHICLE
    # -----------------------------------

    @staticmethod
    def create(db: Session, vehicle: VehicleCreate):
        # Check duplicate vehicle number
        existing = (
            db.query(Vehicle)
            .filter(
                Vehicle.vehicle_number == vehicle.vehicle_number
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Vehicle number already exists."
            )

        # Create vehicle
        obj = Vehicle(
            **vehicle.model_dump()
        )

        db.add(obj)
        db.commit()
        db.refresh(obj)

        return obj

    # -----------------------------------
    # UPDATE VEHICLE
    # -----------------------------------

    @staticmethod
    def update(db: Session, vehicle_id: int, vehicle_data: VehicleUpdate):
        # Find vehicle
        vehicle = (
            db.query(Vehicle)
            .filter(Vehicle.id == vehicle_id)
            .first()
        )

        # Vehicle doesn't exist
        if not vehicle:
            raise HTTPException(
                status_code=404,
                detail="Vehicle not found"
            )

        # Check whether another vehicle
        # already uses this vehicle number
        existing = (
            db.query(Vehicle)
            .filter(
                Vehicle.vehicle_number
                == vehicle_data.vehicle_number,
                Vehicle.id != vehicle_id
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Vehicle number already exists."
            )

        # Update all fields
        for field, value in vehicle_data.model_dump().items():
            setattr(vehicle, field, value)

        db.commit()
        db.refresh(vehicle)

        return vehicle

    # -----------------------------------
    # DELETE VEHICLE
    # -----------------------------------

    @staticmethod
    def delete( db: Session, vehicle_id: int ):
        # Find vehicle
        vehicle = (
            db.query(Vehicle)
            .filter(Vehicle.id == vehicle_id)
            .first()
        )

        # Vehicle doesn't exist
        if not vehicle:
            raise HTTPException(
                status_code=404,
                detail="Vehicle not found"
            )

        # Delete vehicle
        db.delete(vehicle)

        # Save deletion to database
        db.commit()

        return {
            "message": "Vehicle deleted successfully",
            "vehicle_id": vehicle_id
        }