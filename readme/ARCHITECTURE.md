# Project Architecture

## Overview

SupplyMind AI follows a **client-server architecture** with a React single-page application (SPA) communicating with a FastAPI REST backend over HTTP. The backend uses SQLAlchemy ORM for database access and a multi-agent AI system for automated order fulfillment.

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  React 18 + Vite 6  │  Port 3000  │  fetch API calls           │
└──────────────────────────────┬──────────────────────────────────┘
                               │ HTTP (JSON + JWT Bearer)
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND (FastAPI)                           │
│  Port 8000  │  JWT Auth  │  REST API  │  AI Agent Orchestrator  │
├─────────────────────────────────────────────────────────────────┤
│  api/v1/          →  services/       →  models/  →  Database    │
│  core/            →  security, config, dependencies             │
│  agents/          →  inventory, logistics, fleet, risk            │
│  tools/           →  warehouse, inventory, fleet, shipment       │
│  workflow/        →  order_workflow                               │
└──────────────────────────────┬──────────────────────────────────┘
                               │ SQLAlchemy
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│              PostgreSQL / MySQL (via DATABASE_URL)              │
└─────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

| Layer | Technology | Purpose |
|-------|------------|---------|
| Framework | React 18 | UI components and state |
| Build Tool | Vite 6 | Dev server, bundling, HMR |
| Routing | Manual (`useState`) | Page switching in `App.jsx` |
| API Client | Native `fetch` | HTTP calls in `lib/api.js` |
| Maps | Leaflet + react-leaflet | Vehicle GPS tracking |
| Styling | Plain CSS | Dark theme in `index.css` |

### Frontend Folder Structure

```
Frontend/
├── index.html
├── package.json
├── vite.config.js              # Dev server port 3000, /api proxy
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Auth gate + page routing
    ├── index.css               # Global styles
    ├── components/
    │   ├── Sidebar.jsx         # Navigation + role-based menu
    │   └── VehicleTrackingModel.jsx  # Leaflet map modal
    ├── lib/
    │   └── api.js              # All HTTP API methods
    └── pages/
        ├── Login.jsx           # User/Admin login + registration
        ├── Dashboard.jsx       # Aggregate stats
        ├── Orders.jsx          # Order list
        ├── Shipment.jsx        # Shipment tracking
        ├── Vehicles.jsx        # Fleet + live tracking
        ├── warehouse.jsx       # Warehouse details (all users)
        ├── Products.jsx        # Admin: product CRUD
        ├── Inventory.jsx       # Admin: stock management
        └── Agents.jsx          # Admin: AI agent logs
```

## Backend Architecture

| Layer | Technology | Purpose |
|-------|------------|---------|
| Web Framework | FastAPI | REST API, OpenAPI docs |
| ASGI Server | Uvicorn | Production/dev server |
| ORM | SQLAlchemy 2.x | Database models and queries |
| Validation | Pydantic | Request/response schemas |
| Auth | python-jose + bcrypt | JWT tokens, password hashing |
| AI/Agents | LangChain, LangGraph | Agent orchestration framework |

### Backend Folder Structure

```
Backend/
├── main.py                     # FastAPI app entry, CORS, routers
├── requirements.txt
├── .env                        # DATABASE_URL, SECRET_KEY
├── api/v1/                     # REST endpoint routers
│   ├── auth.py                 # Login, register, /me
│   ├── warehouse.py            # Warehouse CRUD (partial)
│   ├── products.py
│   ├── inventory.py
│   ├── orders.py
│   ├── shipments.py
│   ├── vehicles.py
│   ├── agents.py               # Fulfillment + logs
│   ├── dashboard.py            # Stats
│   └── users.py
├── core/
│   ├── config.py               # Settings from .env
│   ├── security.py             # JWT + password hashing
│   └── dependencies.py         # get_current_user, require_admin
├── database/
│   ├── connection.py           # Engine + SessionLocal
│   ├── init_db.py              # create_all tables
│   └── seed.py                 # Sample data
├── models/                     # SQLAlchemy ORM models
├── schemas/                    # Pydantic request/response schemas
├── services/                   # Business logic layer
├── tools/                      # Agent helper tools
├── agents/
│   ├── orchestrator/           # AIOrchestrator
│   ├── inventory/              # InventoryAgent
│   ├── logicstics/             # LogisticsAgent
│   ├── fleet/                  # FleetAgent
│   └── risk/                   # RiskAgent
├── workflow/
│   └── order_workflow.py       # Delegates to orchestrator
└── events/
    └── event_bus.py
```

## Authentication Architecture

```
Login Request
     │
     ▼
POST /auth/login  ──►  AuthService.login()
     │                      │
     │                      ▼
     │                 Verify bcrypt password
     │                      │
     ▼                      ▼
JWT Token (HS256)  ◄──  { sub, role, exp }
     │
     ▼
Stored in localStorage
     │
     ▼
All API calls: Authorization: Bearer <token>
     │
     ▼
get_current_user()  ──►  Decode JWT  ──►  Load User from DB
require_admin()     ──►  403 if role != "admin"
```

## API Layer Pattern

Each resource follows a consistent pattern:

```
Router (api/v1/*.py)
    └── Depends(get_db)           # Database session
    └── Depends(get_current_user) # Auth (GET)
    └── Depends(require_admin)    # Admin-only (POST)
        └── Service (*.py)        # Business logic
            └── Model (models/*.py)  # SQLAlchemy ORM
                └── Schema (schemas/*.py)  # Pydantic validation
```

## AI Agent Architecture

```
Order Fulfillment Request
         │
         ▼
OrderWorkflow.execute()
         │
         ▼
AIOrchestrator.execute()
         │
         ├──► LogisticsAgent  ──► WarehouseTool (pick best warehouse)
         ├──► InventoryAgent  ──► InventoryTool (check/reserve stock)
         ├──► FleetAgent      ──► FleetTool (assign vehicle)
         ├──► RiskAgent       ──► Validate risks
         └──► ShipmentTool    ──► Create shipment, update order
         │
         ▼
AgentLogService  ──►  agent_logs table
```
