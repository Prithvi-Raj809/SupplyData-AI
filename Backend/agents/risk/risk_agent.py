import json

from services.agent_log_service import AgentLogService
from schemas.agent_log_schema import AgentLogCreate


class RiskAgent:
    NAME = "RiskAgent"

    LOW_STOCK_THRESHOLD = 20

    def execute(self, db, state):
        input_data = json.dumps({
            "quantity": state["quantity"],
            "available_stock": state.get("available_stock", 0),
        })

        risks = []

        if state.get("risk") and isinstance(state["risk"], str):
            risks.append(state["risk"])

        available = state.get("available_stock", 0)
        if 0 < available < self.LOW_STOCK_THRESHOLD:
            risks.append("LOW_STOCK")

        if not state.get("warehouse_id"):
            risks.append("NO_WAREHOUSE")

        if not state.get("vehicle_id"):
            if "NO_VEHICLE" not in risks:
                risks.append("NO_VEHICLE")

        if state["quantity"] > 100:
            risks.append("HIGH_VOLUME_ORDER")

        state["risk"] = risks if risks else ["NONE"]
        state["action"] = "Risk Assessment Complete"
        state["message"] = (
            f"Identified risks: {', '.join(risks)}"
            if risks
            else "No significant risks detected"
        )

        AgentLogService.create(db, AgentLogCreate(
            agent_name=self.NAME,
            action="assess_risk",
            status="SUCCESS",
            input_data=input_data,
            output_data=json.dumps({"risks": state["risk"]}),
        ))

        return state
