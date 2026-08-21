import json

from tools.inventory_tool import InventoryTool
from services.agent_log_service import AgentLogService
from schemas.agent_log_schema import AgentLogCreate


class InventoryAgent:
    NAME = "InventoryAgent"

    def execute(self, db, state):
        input_data = json.dumps({
            "product_id": state["product_id"],
            "quantity": state["quantity"],
        })

        try:
            stock = InventoryTool.check_stock(
                db,
                state["product_id"],
                state["quantity"],
                state.get("warehouse_id"),
            )
            state["available_stock"] = stock.available_quantity
            state["warehouse_id"] = stock.warehouse_id
            state["action"] = "Inventory Reserved"
            state["message"] = f"Reserved {state['quantity']} units from warehouse {stock.warehouse_id}"

            AgentLogService.create(db, AgentLogCreate(
                agent_name=self.NAME,
                action="reserve_stock",
                status="SUCCESS",
                input_data=input_data,
                output_data=json.dumps({
                    "warehouse_id": stock.warehouse_id,
                    "available_after": stock.available_quantity,
                }),
            ))
        except Exception as exc:
            state["action"] = "Inventory Failed"
            state["message"] = str(exc.detail if hasattr(exc, "detail") else exc)
            state["risk"] = "INSUFFICIENT_STOCK"

            AgentLogService.create(db, AgentLogCreate(
                agent_name=self.NAME,
                action="reserve_stock",
                status="FAILED",
                input_data=input_data,
                output_data=json.dumps({"error": state["message"]}),
            ))
            raise

        return state
