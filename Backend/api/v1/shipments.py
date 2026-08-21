from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.connection import get_db
from services.shipment_service import ShipmentService
from schemas.shipment_schema import (ShipmentCreate,ShipmentResponse)
from core.dependencies import get_current_user, require_admin
from models.user import User

router = APIRouter(prefix="/shipments",tags=["Shipments"])


@router.post("/", response_model=ShipmentResponse)
def create_shipment(shipment: ShipmentCreate,db: Session = Depends(get_db),_: User = Depends(require_admin),):
    return ShipmentService.create(db, shipment)


@router.get("/", response_model=list[ShipmentResponse])
def get_shipments(db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return ShipmentService.get_all(db)


@router.get("/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(shipment_id: int,db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return ShipmentService.get_by_id(db, shipment_id)
