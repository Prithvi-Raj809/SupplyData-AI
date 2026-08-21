import json

from tools.warehouse_tool import WarehouseTool
from services.agent_log_service import AgentLogService
from schemas.agent_log_schema import AgentLogCreate


class LogisticsAgent:
    NAME = "LogisticsAgent"

    def execute(self, db, state):
        input_data = json.dumps({
            "product_id": state["product_id"],
            "quantity": state["quantity"],
        })

        warehouse = WarehouseTool.best_warehouse(db, state["product_id"])

        if not warehouse:
            state["action"] = "Warehouse Selection Failed"
            state["message"] = "No warehouse with sufficient stock found"
            state["risk"] = "NO_WAREHOUSE"

            AgentLogService.create(db, AgentLogCreate(
                agent_name=self.NAME,
                action="select_warehouse",
                status="FAILED",
                input_data=input_data,
                output_data=json.dumps({"error": state["message"]}),
            ))
            return state

        state["warehouse_id"] = warehouse.warehouse_id
        state["available_stock"] = warehouse.available_quantity
        state["action"] = "Warehouse Selected"
        state["message"] = f"Selected warehouse {warehouse.warehouse_id} with {warehouse.available_quantity} units available"

        AgentLogService.create(db, AgentLogCreate(
            agent_name=self.NAME,
            action="select_warehouse",
            status="SUCCESS",
            input_data=input_data,
            output_data=json.dumps({
                "warehouse_id": warehouse.warehouse_id,
                "available_quantity": warehouse.available_quantity,
            }),
        ))

        return state
