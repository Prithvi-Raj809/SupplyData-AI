from pydantic import BaseModel, ConfigDict


class ShipmentCreate(BaseModel):
    order_id: int
    warehouse_id: int
    vehicle_id: int
    tracking_number: str | None = None


class ShipmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    warehouse_id: int
    vehicle_id: int
    tracking_number: str
    status: str
