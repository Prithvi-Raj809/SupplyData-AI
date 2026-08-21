from sqlalchemy.orm import Session

from models.agent_log import AgentLog

from schemas.agent_log_schema import AgentLogCreate

from services.base_service import BaseService


class AgentLogService(BaseService):

    model = AgentLog

    @staticmethod
    def create(
        db: Session,
        log: AgentLogCreate
    ):

        obj = AgentLog(**log.model_dump())

        db.add(obj)

        db.commit()

        db.refresh(obj)

        return obj