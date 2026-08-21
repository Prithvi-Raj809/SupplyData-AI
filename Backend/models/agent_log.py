from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from models.base import BaseModel


class AgentLog(BaseModel):

    __tablename__ = "agent_logs"

    agent_name: Mapped[str] = mapped_column(
        String(100)
    )

    action: Mapped[str] = mapped_column(
        String(200)
    )

    status: Mapped[str] = mapped_column(
        String(50)
    )

    input_data: Mapped[str] = mapped_column(
        Text
    )

    output_data: Mapped[str] = mapped_column(
        Text
    )