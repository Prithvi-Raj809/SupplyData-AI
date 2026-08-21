from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from services.vehicle_service import VehicleService
from schemas.vehicle_schema import (VehicleCreate,VehicleResponse,VehicleUpdate)
from core.dependencies import get_current_user, require_admin
from models.user import User

router = APIRouter(prefix="/vehicles",tags=["Vehicles"])


@router.post("/", response_model=VehicleResponse)
def create_vehicle(vehicle: VehicleCreate,db: Session = Depends(get_db),_: User = Depends(require_admin),):
    return VehicleService.create(db, vehicle)


@router.get("/", response_model=list[VehicleResponse])
def get_vehicles(db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return VehicleService.get_all(db)


@router.get("/{vehicle_id}", response_model=VehicleResponse)
def get_vehicle(vehicle_id: int,db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return VehicleService.get_by_id(db, vehicle_id)

@router.put("/{vehicle_id}", response_model=VehicleResponse)
def update_vehicle(vehicle_id: int, vehicle_data: VehicleUpdate, db: Session = Depends(get_db),_: User = Depends(require_admin),):
    return VehicleService.update(db, vehicle_id, vehicle_data)

@router.delete("/{vehicle_id}")
def delete_vehicle( vehicle_id: int, db: Session = Depends(get_db),_: User = Depends(require_admin),):
    return VehicleService.delete( db, vehicle_id )

# -----------------------------
# Vehicle Tracking API
# -----------------------------
@router.get("/{vehicle_id}/tracking")
def get_vehicle_tracking(vehicle_id: int,db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    vehicle = VehicleService.get_by_id(db, vehicle_id)

    if vehicle is None:
        raise HTTPException(
            status_code=404,
            detail="Vehicle not found"
        )

    return {
        "id": vehicle.id,
        "vehicle_number": vehicle.vehicle_number,
        "driver_name": vehicle.driver_name,
        "driver_phone": vehicle.driver_phone,
        "status": vehicle.status,
        "capacity": vehicle.capacity,
        "fuel": vehicle.fuel,
        "fastag_balance": vehicle.fastag_balance,
        "speed": vehicle.speed,
        "latitude": vehicle.latitude,
        "longitude": vehicle.longitude,
        "destination": vehicle.destination,
        "cargo": vehicle.cargo,
        "distance_left": vehicle.distance_left,
        "eta": vehicle.eta,
    }