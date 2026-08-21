from typing import TypedDict


class AgentState(TypedDict, total=False):
    order_id: int
    product_id: int
    quantity: int
    warehouse_id: int | None
    vehicle_id: int | None
    shipment_id: int | None
    tracking_number: str | None
    available_stock: int
    action: str
    message: str
    risk: list[str] | str
    steps: list[dict]
    success: bool
