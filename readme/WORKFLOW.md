# Workflow & Business Logic

## Application Workflow

### 1. User Login Workflow

```
Open App
    │
    ▼
Check localStorage for token
    │
    ├── No token ──► Login page
    │                    │
    │                    ├── User tab ──► POST /auth/login (role must be "user")
    │                    └── Admin tab ──► POST /auth/login (role must be "admin")
    │                              │
    │                              ▼
    │                         Store token + user data
    │
    └── Has token ──► GET /auth/me
                           │
                           ├── Valid ──► Load dashboard
                           └── Invalid ──► Clear storage, show login
```

### 2. Role-Based Navigation

| Page | User | Admin | API Access |
|------|------|-------|------------|
| Dashboard | Yes | Yes | GET /dashboard/stats |
| Orders | Yes | Yes | GET /orders/ |
| Shipments | Yes | Yes | GET /shipments/ |
| Vehicles | Yes | Yes | GET /vehicles/, GET /vehicles/{id}/tracking |
| Warehouses | Yes (read-only) | Yes (create + read) | GET /warehouses/, POST /warehouses/ (admin) |
| Products | No | Yes | GET /products/, POST /products/ (admin) |
| Inventory | No | Yes | GET /inventory/, POST /inventory/ (admin) |
| AI Agents | No | Yes | GET /agents/logs, POST /agents/fulfill/{id} |

### 3. Warehouse Management Workflow

**Admin:**
1. Navigate to Warehouses in sidebar
2. Click "+ Add Warehouse"
3. Fill form: name, code, city, state, country, lat/lng, capacity
4. Submit → POST /warehouses/ → warehouse created
5. View warehouse cards with stock stats and expandable details

**User:**
1. Navigate to Warehouses in sidebar
2. View all warehouse cards with:
   - Location (city, state, country)
   - Capacity and utilization percentage
   - Total, available, and reserved stock
3. Click "View Details" to expand:
   - Full location details and GPS coordinates
   - Per-product inventory breakdown

### 4. Inventory Management Workflow (Admin)

```
Admin → Inventory page
    │
    ▼
Select warehouse + product + quantity
    │
    ▼
POST /inventory/
    │
    ▼
InventoryService.create()
    - Sets quantity, reserved_quantity=0, available_quantity=quantity
    │
    ▼
Inventory visible on Inventory page and Warehouse detail view
```

---

## Order Fulfillment Workflow (AI Agents)

This is the core automated workflow that powers SupplyMind AI.

### Trigger

```
POST /agents/fulfill/{order_id}
    or
OrderService.fulfill(db, order_id)
```

### Pipeline Steps

```
┌─────────────────────────────────────────────────────────────┐
│                    AIOrchestrator                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. LogisticsAgent                                           │
│     ├── Input: order items (product_id, quantity)            │
│     ├── Action: WarehouseTool.best_warehouse()               │
│     ├── Logic: Pick warehouse with highest available stock   │
│     └── Output: warehouse_id or risk=NO_WAREHOUSE            │
│                                                              │
│  2. InventoryAgent (skipped if NO_WAREHOUSE)                 │
│     ├── Input: warehouse_id, product_id, quantity            │
│     ├── Action: Check available_quantity >= requested        │
│     ├── Action: Reserve stock (reserved++, available--)      │
│     └── Output: reserved inventory or exception              │
│                                                              │
│  3. FleetAgent                                               │
│     ├── Input: order weight/capacity requirements            │
│     ├── Action: FleetTool.assign_vehicle()                   │
│     ├── Logic: Find AVAILABLE vehicle with enough capacity   │
│     └── Output: vehicle_id or risk=NO_VEHICLE                │
│                                                              │
│  4. RiskAgent                                                │
│     ├── Input: state from all previous agents                │
│     ├── Checks: NO_WAREHOUSE, NO_VEHICLE, INSUFFICIENT_STOCK │
│     └── Output: risk list (empty = proceed)                  │
│                                                              │
│  5. ShipmentTool (if no blockers)                            │
│     ├── Create Shipment (order, warehouse, vehicle)          │
│     ├── Generate tracking_number                             │
│     ├── Update Order.status = SHIPPED                        │
│     └── Output: shipment_id, tracking_number                 │
│                                                              │
│  6. Finalize                                                 │
│     ├── Log to agent_logs table                              │
│     ├── On failure: Order.status = CANCELLED                 │
│     └── Return FulfillmentResponse to frontend               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Agent Tools

| Tool | File | Function |
|------|------|----------|
| WarehouseTool | `tools/warehouse_tool.py` | `best_warehouse(db, product_id)` |
| InventoryTool | `tools/inventory_tool.py` | Check and reserve stock |
| FleetTool | `tools/fleet_tool.py` | Assign available vehicle |
| ShipmentTool | `tools/shipment_tool.py` | Create shipment record |

### Risk Codes

| Code | Meaning | Set By |
|------|---------|--------|
| NO_WAREHOUSE | No warehouse has stock for product | LogisticsAgent |
| INSUFFICIENT_STOCK | Not enough available quantity | InventoryAgent |
| NO_VEHICLE | No available vehicle with capacity | FleetAgent |

---

## API Endpoint Reference

### Authentication

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | Public | Register user |
| POST | /auth/admin/register | Public | Register admin |
| POST | /auth/login | Public | Login, returns JWT |
| GET | /auth/me | Bearer | Current user profile |

### Resources

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /warehouses/ | User | List warehouses |
| POST | /warehouses/ | Admin | Create warehouse |
| GET | /warehouses/{id} | User | Get warehouse by ID |
| GET | /products/ | User | List products |
| POST | /products/ | Admin | Create product |
| GET | /inventory/ | User | List inventory |
| POST | /inventory/ | Admin | Add inventory |
| GET | /orders/ | User | List orders |
| POST | /orders/ | User | Create order |
| GET | /shipments/ | User | List shipments |
| GET | /vehicles/ | User | List vehicles |
| POST | /vehicles/ | Admin | Create vehicle |
| GET | /vehicles/{id}/tracking | User | Vehicle GPS data |
| GET | /dashboard/stats | User | Dashboard statistics |
| GET | /agents/logs | User | AI agent activity logs |
| POST | /agents/fulfill/{id} | User | Trigger order fulfillment |

---

## Database Initialization Workflow

```
1. Configure Backend/.env with DATABASE_URL
2. python database/init_db.py    → Creates all tables
3. python database/seed.py       → Inserts sample data:
   - 5 products
   - 3 warehouses (Mumbai, Delhi, Bangalore)
   - 9 inventory records
   - 4 vehicles
4. uvicorn main:app --reload     → Start API server
5. npm run dev (Frontend)        → Start UI
6. Register admin via Admin tab  → Create admin account
7. Register user via User tab    → Create user account
```
