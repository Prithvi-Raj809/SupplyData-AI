from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db
from models.product import Product
from models.warehouse import Warehouse
from models.inventory import Inventory
from models.order import Order
from models.shipment import Shipment
from models.vehicle import Vehicle
from models.agent_log import AgentLog
from core.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return {
        "products": db.query(Product).count(),
        "warehouses": db.query(Warehouse).count(),
        "inventory": db.query(Inventory).count(),
        "total_stock": sum(i.available_quantity for i in db.query(Inventory).all()),
        "orders": db.query(Order).count(),
        "shipments": db.query(Shipment).count(),
        "vehicles": db.query(Vehicle).count(),
        "available_vehicles": db.query(Vehicle).filter(Vehicle.status == "AVAILABLE").count(),
        "agent_logs": db.query(AgentLog).count(),
    }
