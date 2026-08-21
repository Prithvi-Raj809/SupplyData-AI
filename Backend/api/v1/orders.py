from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db

from schemas.order_schema import (
    OrderCreate,
    OrderResponse
)

from services.order_service import OrderService
from core.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/orders",tags=["Orders"])


@router.post("/", response_model=OrderResponse)
def create_order(order: OrderCreate, db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return OrderService.create(db, order)


@router.get("/", response_model=list[OrderResponse])
def get_orders(db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return OrderService.get_all(db)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int,db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    order = OrderService.get_by_id(db, order_id)
    if not order:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Order not found")
    return order