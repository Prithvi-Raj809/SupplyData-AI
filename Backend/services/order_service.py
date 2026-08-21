from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.order import Order, OrderStatus
from models.order_item import OrderItem
from models.product import Product
from schemas.order_schema import OrderCreate
from services.base_service import BaseService
from workflow.order_workflow import OrderWorkflow


class OrderService(BaseService):
    model = Order

    @staticmethod
    def create(db: Session, order: OrderCreate):
        db_order = Order(customer_name=order.customer_name)
        db.add(db_order)
        db.flush()

        total = 0

        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

            total += product.price * item.quantity

            db_item = OrderItem(
                order_id=db_order.id,
                product_id=product.id,
                quantity=item.quantity,
                price=product.price,
            )
            db.add(db_item)

        db_order.total_amount = total
        db_order.status = OrderStatus.CREATED
        db.commit()
        db.refresh(db_order)
        return db_order

    @staticmethod
    def fulfill(db: Session, order_id: int):
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        if order.status not in (OrderStatus.CREATED, OrderStatus.RESERVED):
            raise HTTPException(
                status_code=400,
                detail=f"Order cannot be fulfilled in status {order.status.value}",
            )

        if not order.items:
            raise HTTPException(status_code=400, detail="Order has no items")

        first_item = order.items[0]
        state = {
            "order_id": order.id,
            "product_id": first_item.product_id,
            "quantity": first_item.quantity,
            "warehouse_id": None,
            "vehicle_id": None,
            "available_stock": 0,
            "action": "",
            "message": "",
            "risk": [],
        }

        order.status = OrderStatus.RESERVED
        db.commit()

        result = OrderWorkflow.execute(db, state)
        db.refresh(order)
        result["order_status"] = order.status.value
        return result
