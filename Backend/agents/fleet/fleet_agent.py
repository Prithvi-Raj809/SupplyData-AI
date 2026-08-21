import json

from tools.fleet_tool import FleetTool
from services.agent_log_service import AgentLogService
from schemas.agent_log_schema import AgentLogCreate


class FleetAgent:
    NAME = "FleetAgent"

    def execute(self, db, state):
        input_data = json.dumps({"quantity": state["quantity"]})

        vehicle = FleetTool.assign_vehicle(db, state["quantity"])

        if not vehicle:
            state["action"] = "Vehicle Assignment Failed"
            state["message"] = "No available vehicle with sufficient capacity"
            state["risk"] = "NO_VEHICLE"

            AgentLogService.create(db, AgentLogCreate(
                agent_name=self.NAME,
                action="assign_vehicle",
                status="FAILED",
                input_data=input_data,
                output_data=json.dumps({"error": state["message"]}),
            ))
            return state

        vehicle.status = "ASSIGNED"
        db.commit()

        state["vehicle_id"] = vehicle.id
        state["action"] = "Vehicle Assigned"
        state["message"] = f"Assigned vehicle {vehicle.vehicle_number} (driver: {vehicle.driver_name})"

        AgentLogService.create(db, AgentLogCreate(
            agent_name=self.NAME,
            action="assign_vehicle",
            status="SUCCESS",
            input_data=input_data,
            output_data=json.dumps({
                "vehicle_id": vehicle.id,
                "vehicle_number": vehicle.vehicle_number,
                "driver_name": vehicle.driver_name,
            }),
        ))

        return state
