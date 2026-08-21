# SupplyMind AI — Project Documentation

SupplyMind AI is an AI-powered supply chain management platform that combines a React frontend with a FastAPI backend. It manages products, warehouses, inventory, orders, shipments, and fleet vehicles, and uses multi-agent AI orchestration to fulfill orders automatically.

## Documentation Index

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture, folder structure, and tech stack |
| [DATA_FLOW.md](./DATA_FLOW.md) | End-to-end data flow between frontend, backend, and database |
| [MODELS.md](./MODELS.md) | Database models, relationships, and schemas |
| [PACKAGES.md](./PACKAGES.md) | Frontend and backend dependencies |
| [WORKFLOW.md](./WORKFLOW.md) | Order fulfillment workflow and AI agent pipeline |

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- PostgreSQL or MySQL database

### Backend Setup

```bash
cd Backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure .env with DATABASE_URL, SECRET_KEY, etc.
python database/init_db.py
python database/seed.py

uvicorn main:app --reload --port 8000
```

### Frontend Setup

```bash
cd Frontend
npm install
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## User Roles

| Role | Access |
|------|--------|
| **User** | Dashboard, Orders, Shipments, Vehicles, Warehouses (read-only) |
| **Admin** | All user pages + Products, Inventory, Warehouses (create), AI Agents |

## Project Structure

```
SupplyMind-AI/
├── Frontend/          # React + Vite SPA
├── Backend/           # FastAPI REST API + AI agents
├── readme/            # Project documentation (this folder)
└── venv/              # Python virtual environment
```
