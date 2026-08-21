import json

from agents.inventory.inventory_agent import InventoryAgent
from agents.logicstics.logistics_agent import LogisticsAgent
from agents.fleet.fleet_agent import FleetAgent
from agents.risk.risk_agent import RiskAgent
from tools.shipment_tool import ShipmentTool
from models.order import Order, OrderStatus
from services.agent_log_service import AgentLogService
from schemas.agent_log_schema import AgentLogCreate


class AIOrchestrator:
    AGENTS = [
        ("inventory", InventoryAgent),
        ("logistics", LogisticsAgent),
        ("fleet", FleetAgent),
        ("risk", RiskAgent),
    ]

    def __init__(self):
        self.inventory = InventoryAgent()
        self.logistics = LogisticsAgent()
        self.fleet = FleetAgent()
        self.risk = RiskAgent()

    def execute(self, db, state):
        steps = []

        state = self.logistics.execute(db, state)
        steps.append({"agent": "LogisticsAgent", "action": state["action"], "message": state.get("message", "")})

        if state.get("risk") == "NO_WAREHOUSE":
            return self._finalize(db, state, steps, success=False)

        try:
            state = self.inventory.execute(db, state)
            steps.append({"agent": "InventoryAgent", "action": state["action"], "message": state.get("message", "")})
        except Exception as exc:
            state["message"] = str(exc.detail if hasattr(exc, "detail") else exc)
            return self._finalize(db, state, steps, success=False)

        state = self.fleet.execute(db, state)
        steps.append({"agent": "FleetAgent", "action": state["action"], "message": state.get("message", "")})

        state = self.risk.execute(db, state)
        steps.append({"agent": "RiskAgent", "action": state["action"], "message": state.get("message", "")})

        has_blockers = any(r in state.get("risk", []) for r in ("NO_VEHICLE", "INSUFFICIENT_STOCK", "NO_WAREHOUSE"))
        if has_blockers:
            return self._finalize(db, state, steps, success=False)

        if state.get("warehouse_id") and state.get("vehicle_id"):
            shipment = ShipmentTool.create_shipment(
                db,
                state["order_id"],
                state["warehouse_id"],
                state["vehicle_id"],
            )
            state["shipment_id"] = shipment.id
            state["tracking_number"] = shipment.tracking_number
            state["action"] = "Order Fulfilled"
            steps.append({
                "agent": "Orchestrator",
                "action": "create_shipment",
                "message": f"Shipment created: {shipment.tracking_number}",
            })

            order = db.query(Order).filter(Order.id == state["order_id"]).first()
            if order:
                order.status = OrderStatus.SHIPPED
                db.commit()

        state["steps"] = steps
        return state

    def _finalize(self, db, state, steps, success):
        state["steps"] = steps
        state["success"] = success

        order = db.query(Order).filter(Order.id == state["order_id"]).first()
        if order:
            order.status = OrderStatus.CANCELLED if not success else OrderStatus.READY_FOR_SHIPMENT
            db.commit()

        AgentLogService.create(db, AgentLogCreate(
            agent_name="Orchestrator",
            action="fulfill_order",
            status="SUCCESS" if success else "FAILED",
            input_data=json.dumps({"order_id": state["order_id"]}),
            output_data=json.dumps({"steps": steps, "risk": state.get("risk")}),
        ))

        return state
