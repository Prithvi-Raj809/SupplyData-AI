from agents.orchestrator.orchestrator import AIOrchestrator


class OrderWorkflow:

    @staticmethod
    def execute(
        db,
        state
    ):

        return AIOrchestrator().execute(

            db,

            state

        )