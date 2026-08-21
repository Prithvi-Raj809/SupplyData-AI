"""Quick test for the AI agent orchestrator."""

from database.connection import SessionLocal
from database.seed import seed
from agents.orchestrator.orchestrator import AIOrchestrator
from models.order import Order, OrderStatus
from models.order_item import OrderItem


def test_orchestrator():
    seed()
    db = SessionLocal()

    order = Order(customer_name="Test Customer", status=OrderStatus.CREATED, total_amount=459.9)
    db.add(order)
    db.flush()
    db.add(OrderItem(order_id=order.id, product_id=1, quantity=10, price=45.99))
    db.commit()

    state = {
        "order_id": order.id,
        "product_id": 1,
        "quantity": 10,
        "warehouse_id": None,
        "vehicle_id": None,
        "available_stock": 0,
        "action": "",
        "message": "",
        "risk": [],
    }

    result = AIOrchestrator().execute(db, state)
    print("Orchestrator result:")
    for key, value in result.items():
        print(f"  {key}: {value}")

    db.close()


if __name__ == "__main__":
    test_orchestrator()
