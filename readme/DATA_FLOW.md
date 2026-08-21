# Data Flow

This document describes how data moves through SupplyMind AI — from user interactions in the browser to database persistence and AI agent processing.

## 1. Authentication Flow

```
┌──────────┐    POST /auth/login     ┌──────────┐    Query users    ┌──────────┐
│  Login   │ ──────────────────────► │  Auth    │ ────────────────► │ Database │
│  Page    │ ◄────────────────────── │  Router  │ ◄──────────────── │  users   │
└──────────┘    { access_token }     └──────────┘    User record    └──────────┘
     │
     ▼
localStorage: token, role, username, full_name
     │
     ▼
GET /auth/me  ──►  Validate JWT  ──►  Return user profile
     │
     ▼
App.jsx sets user state  ──►  Sidebar shows role-based navigation
```

### Registration Flow

| Endpoint | Role Created | Tab |
|----------|--------------|-----|
| `POST /auth/register` | `user` | User tab |
| `POST /auth/admin/register` | `admin` | Admin tab |

## 2. Page Data Loading Flow

Every authenticated page follows this pattern:

```
Page Component (useEffect)
     │
     ▼
api.getXxx()  in lib/api.js
     │
     ▼
fetch(BASE + path, { Authorization: Bearer token })
     │
     ▼
FastAPI Router  ──►  get_current_user dependency
     │
     ▼
Service Layer  ──►  SQLAlchemy query
     │
     ▼
JSON Response  ──►  setState in React component  ──►  UI render
```

### Example: Warehouses Page (User Panel)

```
warehouse.jsx
     │
     ├── api.getWarehouses()  ──►  GET /warehouses/
     ├── api.getInventory()   ──►  GET /inventory/
     └── api.getProducts()    ──►  GET /products/
     │
     ▼
Merge data client-side:
  - Warehouse location, capacity, coordinates
  - Inventory stats per warehouse (total, available, reserved)
  - Product names for inventory rows
     │
     ▼
Card-based UI with expandable detail sections
```

## 3. Admin Create Flow

```
Admin Form Submit
     │
     ▼
api.createXxx(data)  ──►  POST /xxx/
     │
     ▼
require_admin dependency  ──►  403 if not admin
     │
     ▼
Pydantic schema validation (WarehouseCreate, etc.)
     │
     ▼
Service.create()  ──►  db.add() + db.commit()
     │
     ▼
Response model  ──►  Frontend reloads list
```

## 4. Order Fulfillment Data Flow

This is the core AI pipeline that automates supply chain decisions:

```
POST /agents/fulfill/{order_id}
     │
     ▼
OrderService.fulfill(db, order_id)
     │
     ▼
Build initial state: { order_id, items: [{ product_id, quantity }] }
     │
     ▼
OrderWorkflow.execute(db, state)
     │
     ▼
AIOrchestrator.execute(db, state)
     │
     ├─ STEP 1: LogisticsAgent
     │    └── WarehouseTool.best_warehouse(db, product_id)
     │         └── Query inventory JOIN warehouses
     │         └── Pick warehouse with highest available_quantity
     │         └── state.warehouse_id = selected warehouse
     │
     ├─ STEP 2: InventoryAgent
     │    └── InventoryTool.check_and_reserve(db, warehouse_id, product_id, qty)
     │         └── Verify available_quantity >= requested
     │         └── Increment reserved_quantity, decrement available_quantity
     │
     ├─ STEP 3: FleetAgent
     │    └── FleetTool.assign_vehicle(db)
     │         └── Find AVAILABLE vehicle with sufficient capacity
     │         └── state.vehicle_id = assigned vehicle
     │
     ├─ STEP 4: RiskAgent
     │    └── Validate: NO_WAREHOUSE, NO_VEHICLE, INSUFFICIENT_STOCK
     │         └── state.risk = [] or list of risk codes
     │
     └─ STEP 5: ShipmentTool (if no blockers)
          └── Create Shipment record (order_id, warehouse_id, vehicle_id)
          └── Generate tracking_number
          └── Update Order.status = SHIPPED
     │
     ▼
AgentLogService.create()  ──►  agent_logs table
     │
     ▼
FulfillmentResponse  ──►  Frontend displays result
```

## 5. Dashboard Stats Flow

```
Dashboard.jsx
     │
     ▼
GET /dashboard/stats
     │
     ▼
DashboardService aggregates:
  - COUNT products
  - COUNT warehouses
  - COUNT orders (by status)
  - COUNT shipments
  - COUNT vehicles
     │
     ▼
Stat cards rendered on Dashboard
```

## 6. Vehicle Tracking Flow

```
Vehicles.jsx  ──►  GET /vehicles/
     │
     ▼
User clicks "Track" on a vehicle
     │
     ▼
GET /vehicles/{id}/tracking
     │
     ▼
Returns: latitude, longitude, speed, destination, eta, fuel, etc.
     │
     ▼
VehicleTrackingModel.jsx  ──►  Leaflet map with marker
```

## 7. Database Entity Relationships

```
User (standalone)

Product ──────┬──── Inventory ────── Warehouse
              │           │
              │           └── warehouse_id, product_id, quantities
              │
              └──── OrderItem ────── Order ────── Shipment
                                          │
                                          ├── warehouse_id
                                          └── vehicle_id ── Vehicle

AgentLog (standalone audit trail)
```

## 8. Request/Response Data Formats

### Warehouse Response (GET /warehouses/)

```json
{
  "id": 1,
  "name": "Central Hub",
  "code": "WH-MUM",
  "city": "Mumbai",
  "state": "Maharashtra",
  "country": "India",
  "latitude": 19.0760,
  "longitude": 72.8777,
  "capacity": 50000
}
```

### Inventory Response (GET /inventory/)

```json
{
  "id": 1,
  "warehouse_id": 1,
  "product_id": 1,
  "quantity": 500,
  "reserved_quantity": 0,
  "available_quantity": 500
}
```

### JWT Token Payload

```json
{
  "sub": "username",
  "role": "user",
  "exp": 1234567890
}
```
