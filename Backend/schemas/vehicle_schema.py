from pydantic import BaseModel, ConfigDict


class VehicleCreate(BaseModel):
    vehicle_number: str
    driver_name: str
    driver_phone: str
    capacity: int
    fuel: int
    fastag_balance: float
    speed: int
    destination: str
    distance_left: int
    eta: str
    cargo: str

class VehicleUpdate(BaseModel):
    vehicle_number: str | None = None
    driver_name: str | None = None
    driver_phone: str | None = None
    capacity: int | None = None
    fuel: int | None = None
    fastag_balance: float | None = None
    speed: int | None = None
    destination: str | None = None
    distance_left: int | None = None
    eta: str | None = None
    cargo: str | None = None

class VehicleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    vehicle_number: str
    driver_name: str
    driver_phone: str | None = None

    capacity: int
    status: str

    fuel: int
    fastag_balance: float
    speed: int

    latitude: float
    longitude: float

    destination: str | None = None
    cargo: str | None = None

    distance_left: float
    eta: str | None = None