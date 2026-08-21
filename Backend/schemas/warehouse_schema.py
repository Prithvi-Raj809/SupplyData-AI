from pydantic import BaseModel, ConfigDict


class WarehouseCreate(BaseModel):
    name: str
    code: str
    city: str
    state: str
    country: str
    latitude: float
    longitude: float
    capacity: int


class WarehouseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    code: str
    city: str
    state: str
    country: str
    latitude: float
    longitude: float
    capacity: int