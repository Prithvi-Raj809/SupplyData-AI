"""Seed the database with sample supply chain data."""

from database.connection import SessionLocal, engine
from models.base import Base
from models.product import Product
from models.warehouse import Warehouse
from models.inventory import Inventory
from models.vehicle import Vehicle

Base.metadata.create_all(bind=engine)

PRODUCTS = [
    {"sku": "SKU-001", "name": "Industrial Bearings", "description": "High-precision bearings", "category": "Parts", "price": 45.99, "weight": 0.5},
    {"sku": "SKU-002", "name": "Hydraulic Pump", "description": "Heavy-duty hydraulic pump", "category": "Machinery", "price": 320.00, "weight": 12.0},
    {"sku": "SKU-003", "name": "Steel Plates", "description": "Grade-A steel plates", "category": "Raw Materials", "price": 89.50, "weight": 25.0},
    {"sku": "SKU-004", "name": "Circuit Boards", "description": "IoT control boards", "category": "Electronics", "price": 156.75, "weight": 0.2},
    {"sku": "SKU-005", "name": "Packaging Boxes", "description": "Corrugated shipping boxes", "category": "Packaging", "price": 12.99, "weight": 1.0},
]

WAREHOUSES = [
    {"name": "Central Hub", "code": "WH-MUM", "city": "Mumbai", "state": "Maharashtra", "country": "India", "latitude": 19.0760, "longitude": 72.8777, "capacity": 50000},
    {"name": "North Distribution", "code": "WH-DEL", "city": "Delhi", "state": "Delhi", "country": "India", "latitude": 28.7041, "longitude": 77.1025, "capacity": 35000},
    {"name": "South Logistics", "code": "WH-BLR", "city": "Bangalore", "state": "Karnataka", "country": "India", "latitude": 12.9716, "longitude": 77.5946, "capacity": 40000},
]

INVENTORY = [
    (1, 1, 500), (1, 2, 300), (1, 3, 150),
    (2, 1, 200), (2, 4, 400), (2, 5, 800),
    (3, 2, 250), (3, 3, 600), (3, 5, 1000),
]

VEHICLES = [
    {"vehicle_number": "MH-01-AB-1234", "driver_name": "Rajesh Kumar", "capacity": 500, "status": "AVAILABLE"},
    {"vehicle_number": "DL-02-CD-5678", "driver_name": "Amit Singh", "capacity": 1000, "status": "AVAILABLE"},
    {"vehicle_number": "KA-03-EF-9012", "driver_name": "Priya Sharma", "capacity": 750, "status": "AVAILABLE"},
    {"vehicle_number": "MH-04-GH-3456", "driver_name": "Vikram Patel", "capacity": 200, "status": "AVAILABLE"},
]


def seed():
    db = SessionLocal()

    try:
        if db.query(Product).count() == 0:
            db.add_all([Product(**p) for p in PRODUCTS])
            db.flush()
            print(f"  Added {len(PRODUCTS)} products")

        if db.query(Warehouse).count() == 0:
            db.add_all([Warehouse(**w) for w in WAREHOUSES])
            db.flush()
            print(f"  Added {len(WAREHOUSES)} warehouses")

        if db.query(Inventory).count() == 0:
            for wh_id, prod_id, qty in INVENTORY:
                db.add(Inventory(
                    warehouse_id=wh_id,
                    product_id=prod_id,
                    quantity=qty,
                    reserved_quantity=0,
                    available_quantity=qty,
                ))
            print(f"  Added {len(INVENTORY)} inventory records")

        if db.query(Vehicle).count() == 0:
            db.add_all([Vehicle(**v) for v in VEHICLES])
            print(f"  Added {len(VEHICLES)} vehicles")

        db.commit()
        print("Database seed complete.")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
