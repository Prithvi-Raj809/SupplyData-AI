from pydantic import BaseModel, ConfigDict


class AgentLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    agent_name: str
    action: str
    status: str
    input_data: str
    output_data: str
    created_at: str | None = None


class FulfillmentResponse(BaseModel):
    order_id: int
    order_status: str
    action: str
    message: str
    warehouse_id: int | None = None
    vehicle_id: int | None = None
    shipment_id: int | None = None
    tracking_number: str | None = None
    risk: list[str] = []
    steps: list[dict] = []
    success: bool = False
