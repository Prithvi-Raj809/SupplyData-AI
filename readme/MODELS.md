# Database Models

All models inherit from `BaseModel` (`Backend/models/base.py`) which provides:

| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer | Primary key, auto-increment |
| `created_at` | DateTime | Record creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

Tables are created via `Base.metadata.create_all()` in `init_db.py` and `seed.py`.

---

## User

**Table:** `users`  
**File:** `Backend/models/user.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| full_name | String(100) | NOT NULL | Display name |
| username | String(50) | UNIQUE, NOT NULL, indexed | Login username |
| email | String(100) | UNIQUE, NOT NULL, indexed | Email address |
| password | String(255) | NOT NULL | Bcrypt hashed password |
| role | String(30) | NOT NULL, default `"manager"` | `"user"` or `"admin"` |

**Roles:** Set explicitly by auth service — `"user"` via register, `"admin"` via admin register.

---

## Product

**Table:** `products`  
**File:** `Backend/models/product.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| sku | String(50) | UNIQUE, NOT NULL, indexed | Stock keeping unit |
| name | String(255) | NOT NULL | Product name |
| description | String(500) | nullable | Product description |
| category | String(100) | | Product category |
| price | Float | NOT NULL | Unit price |
| weight | Float | default 0 | Weight in kg |

**Relationships:**
- `inventory` → many `Inventory` records
- `order_items` → many `OrderItem` records

---

## Warehouse

**Table:** `warehouses`  
**File:** `Backend/models/warehouse.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| name | String(100) | NOT NULL | Warehouse name |
| code | String(20) | UNIQUE, indexed | Short code (e.g. WH-MUM) |
| city | String(100) | | City |
| state | String(100) | | State/province |
| country | String(100) | | Country |
| latitude | Float | | GPS latitude |
| longitude | Float | | GPS longitude |
| capacity | Integer | | Max storage capacity (units) |

**Relationships:**
- `inventory` → many `Inventory` records

**Sample seed data:** Mumbai (WH-MUM), Delhi (WH-DEL), Bangalore (WH-BLR)

---

## Inventory

**Table:** `inventory`  
**File:** `Backend/models/inventory.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| warehouse_id | Integer | FK → warehouses.id | Warehouse reference |
| product_id | Integer | FK → products.id | Product reference |
| quantity | Integer | default 0 | Total stock quantity |
| reserved_quantity | Integer | default 0 | Reserved for orders |
| available_quantity | Integer | default 0 | Available for new orders |

**Relationships:**
- `warehouse` → `Warehouse`
- `product` → `Product`

---

## Order

**Table:** `orders`  
**File:** `Backend/models/order.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| customer_name | String(100) | | Customer name |
| status | Enum(OrderStatus) | default CREATED | Order lifecycle status |
| total_amount | Float | default 0 | Order total |

**OrderStatus enum:**
- `CREATED` → `RESERVED` → `READY_FOR_SHIPMENT` → `SHIPPED` → `DELIVERED`
- `CANCELLED` (on fulfillment failure)

**Relationships:**
- `items` → many `OrderItem` (cascade delete)
- `shipment` → one `Shipment`

---

## OrderItem

**Table:** `order_items`  
**File:** `Backend/models/order_item.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| order_id | Integer | FK → orders.id | Parent order |
| product_id | Integer | FK → products.id | Product ordered |
| quantity | Integer | | Quantity ordered |
| price | Float | | Unit price at time of order |

**Relationships:**
- `order` → `Order`
- `product` → `Product`

---

## Shipment

**Table:** `shipments`  
**File:** `Backend/models/shipment.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| order_id | Integer | FK → orders.id | Linked order |
| warehouse_id | Integer | FK → warehouses.id | Origin warehouse |
| vehicle_id | Integer | FK → vehicles.id | Assigned vehicle |
| tracking_number | String(100) | UNIQUE | Shipment tracking ID |
| status | Enum(ShipmentStatus) | default CREATED | Shipment status |

**ShipmentStatus enum:** `CREATED`, `IN_TRANSIT`, `DELIVERED`

**Relationships:**
- `order` → `Order`
- `warehouse` → `Warehouse`
- `vehicle` → `Vehicle`

---

## Vehicle

**Table:** `vehicles`  
**File:** `Backend/models/vehicle.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| vehicle_number | String(30) | UNIQUE | License plate |
| driver_name | String(100) | | Driver name |
| driver_phone | String(20) | nullable | Contact number |
| capacity | Integer | | Load capacity (kg/units) |
| status | String(30) | default "AVAILABLE" | AVAILABLE, IN_TRANSIT, etc. |
| fuel | Integer | default 100 | Fuel percentage |
| fastag_balance | Float | default 1000 | Toll balance |
| speed | Integer | default 0 | Current speed |
| latitude | Float | default 12.9716 | GPS latitude |
| longitude | Float | default 77.5946 | GPS longitude |
| destination | String(255) | nullable | Current destination |
| cargo | String(255) | nullable | Current cargo description |
| distance_left | Float | default 0 | Distance to destination (km) |
| eta | String(50) | nullable | Estimated arrival time |

**Relationships:**
- `shipments` → many `Shipment` records

---

## AgentLog

**Table:** `agent_logs`  
**File:** `Backend/models/agent_log.py`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| agent_name | String(100) | | Agent that performed action |
| action | String(200) | | Action performed |
| status | String(50) | | SUCCESS or FAILED |
| input_data | Text | | JSON input to agent |
| output_data | Text | | JSON output from agent |

Used for auditing AI agent decisions during order fulfillment.

---

## Entity Relationship Diagram

```
┌─────────┐       ┌───────────┐       ┌───────────┐
│  User   │       │  Product  │       │ Warehouse │
└─────────┘       └─────┬─────┘       └─────┬─────┘
                        │                    │
                        └──────┬─────────────┘
                               │
                         ┌─────▼─────┐
                         │ Inventory │
                         └───────────┘

┌─────────┐       ┌───────────┐       ┌───────────┐
│  Order  │───────│ OrderItem │───────│  Product  │
└────┬────┘       └───────────┘       └───────────┘
     │
     ▼
┌──────────┐      ┌───────────┐      ┌───────────┐
│ Shipment │──────│ Warehouse │      │  Vehicle  │
└──────────┘      └───────────┘      └───────────┘

┌───────────┐
│ AgentLog  │  (standalone audit)
└───────────┘
```
