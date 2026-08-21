from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from api.v1.products import router as product_router
from api.v1.warehouse import router as warehouse_router
from api.v1.inventory import router as inventory_router
from api.v1.orders import router as order_router
from api.v1.shipments import router as shipment_router
from api.v1.vehicles import router as vehicle_router
from api.v1.users import router as user_router
from api.v1.agents import router as agent_router
from api.v1.dashboard import router as dashboard_router
from api.v1.auth import router as auth_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI Agentic Supply Chain Management Platform",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(product_router)
app.include_router(warehouse_router)
app.include_router(inventory_router)
app.include_router(order_router)
app.include_router(shipment_router)
app.include_router(vehicle_router)
app.include_router(user_router)
app.include_router(agent_router)
app.include_router(dashboard_router)
app.include_router(auth_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to SupplyMind AI",
        "version": settings.VERSION,
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
