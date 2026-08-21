from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db

from services.inventory_service import InventoryService

from schemas.inventory_schema import (
    InventoryCreate,
    InventoryResponse
)

from core.dependencies import get_current_user, require_admin
from models.user import User

router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"]
)


@router.post("/", response_model=InventoryResponse)
def create_inventory(
    inventory: InventoryCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return InventoryService.create(db, inventory)


@router.get("/", response_model=list[InventoryResponse])
def get_inventory(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return InventoryService.get_all(db)