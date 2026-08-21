from sqlalchemy.orm import Session

from models.product import Product
from schemas.product_schema import ProductCreate

from services.base_service import BaseService


class ProductService(BaseService):

    model = Product

    @staticmethod
    def create(
        db: Session,
        product: ProductCreate
    ):

        obj = Product(**product.model_dump())

        db.add(obj)

        db.commit()

        db.refresh(obj)

        return obj