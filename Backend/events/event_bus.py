class EventBus:

    @staticmethod
    def publish(event_name, payload):

        print(f"{event_name} published")

        print(payload)