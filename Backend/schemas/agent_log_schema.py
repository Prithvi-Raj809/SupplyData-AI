from pydantic import BaseModel, ConfigDict


class AgentLogCreate(BaseModel):
    agent_name: str
    action: str
    status: str
    input_data: str
    output_data: str


class AgentLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    agent_name: str
    action: str
    status: str
    input_data: str
    output_data: str