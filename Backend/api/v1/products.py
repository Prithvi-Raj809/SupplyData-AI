from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.connection import get_db
from schemas.product_schema import ProductCreate, ProductResponse
from services.product_service import ProductService
from core.dependencies import get_current_user, require_admin
from models.user import User

router = APIRouter( prefix="/products",tags=["Products"])

@router.post("/", response_model=ProductResponse)
def create_product(product: ProductCreate,db: Session = Depends(get_db),_: User = Depends(require_admin),):
    return ProductService.create(db, product)


@router.get("/", response_model=list[ProductResponse])
def get_products(db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return ProductService.get_all(db)


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int,db: Session = Depends(get_db),_: User = Depends(get_current_user),):
    return ProductService.get_by_id(db, product_id)