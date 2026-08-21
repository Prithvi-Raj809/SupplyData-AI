from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.connection import get_db
from services.warehouse_service import WarehouseService
from schemas.warehouse_schema import (WarehouseCreate,WarehouseResponse)
from core.dependencies import get_current_user, require_admin
from models.user import User

router = APIRouter(prefix="/warehouses",tags=["Warehouses"])


@router.post("/", response_model=WarehouseResponse)
def create_warehouse(warehouse: WarehouseCreate,db: Session = Depends(get_db), _: User = Depends(require_admin),):
    return WarehouseService.create_warehouse(db, warehouse)


@router.get("/", response_model=list[WarehouseResponse])
def get_warehouses(db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return WarehouseService.get_all_warehouses(db)


@router.get("/{warehouse_id}", response_model=WarehouseResponse)
def get_warehouse(warehouse_id: int,db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return WarehouseService.get_warehouse_by_id(db, warehouse_id)