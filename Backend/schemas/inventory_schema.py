from pydantic import BaseModel, ConfigDict


class InventoryCreate(BaseModel):
    warehouse_id: int
    product_id: int
    quantity: int


class InventoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    warehouse_id: int
    product_id: int
    quantity: int
    reserved_quantity: int
    available_quantity: int