from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db
from schemas.agent_schema import AgentLogResponse, FulfillmentResponse
# from schemas.order_schema import OrderCreate, OrderResponse
from services.order_service import OrderService
from services.agent_log_service import AgentLogService
from core.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/agents", tags=["AI Agents"])


@router.get("/logs", response_model=list[AgentLogResponse])
def get_agent_logs(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    logs = AgentLogService.get_all(db)
    return [
        AgentLogResponse(
            id=log.id,
            agent_name=log.agent_name,
            action=log.action,
            status=log.status,
            input_data=log.input_data,
            output_data=log.output_data,
            created_at=log.created_at.isoformat() if log.created_at else None,
        )
        for log in logs
    ]


@router.post("/fulfill/{order_id}", response_model=FulfillmentResponse)
def fulfill_order(
    order_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    result = OrderService.fulfill(db, order_id)
    risks = result.get("risk", [])
    if isinstance(risks, str):
        risks = [risks]
    return FulfillmentResponse(
        order_id=result["order_id"],
        order_status=result.get("order_status", ""),
        action=result.get("action", ""),
        message=result.get("message", ""),
        warehouse_id=result.get("warehouse_id"),
        vehicle_id=result.get("vehicle_id"),
        shipment_id=result.get("shipment_id"),
        tracking_number=result.get("tracking_number"),
        risk=risks,
        steps=result.get("steps", []),
        success=result.get("success", "shipment_id" in result),
    )
