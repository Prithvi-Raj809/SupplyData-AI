# Installed Packages

## Frontend Packages

**File:** `Frontend/package.json`

### Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^18.3.1 | UI component library |
| react-dom | ^18.3.1 | React DOM rendering |
| leaflet | ^1.9.4 | Interactive maps for vehicle tracking |
| react-leaflet | ^4.2.1 | React bindings for Leaflet |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| vite | ^6.0.7 | Build tool and dev server |
| @vitejs/plugin-react | ^4.3.4 | Vite plugin for React JSX/HMR |

### Frontend Scripts

| Script | Command | Description |
|--------|---------|-------------|
| dev | `vite` | Start dev server on port 3000 |
| build | `vite build` | Production build |
| preview | `vite preview` | Preview production build |

### Notable Absences

The frontend intentionally uses minimal dependencies:
- No react-router (manual page state in App.jsx)
- No axios (native fetch in api.js)
- No UI component library (custom CSS)
- No state management library (React useState/useEffect)

---

## Backend Packages

**File:** `Backend/requirements.txt`

### Web Framework

| Package | Version | Purpose |
|---------|---------|---------|
| fastapi | 0.141.1 | REST API framework |
| uvicorn | 0.52.1 | ASGI server |
| starlette | 1.3.1 | ASGI toolkit (FastAPI dependency) |
| python-multipart | 0.0.32 | Form/file upload support |

### Database & ORM

| Package | Version | Purpose |
|---------|---------|---------|
| SQLAlchemy | 2.0.51 | ORM for database models and queries |
| alembic | 1.19.0 | Database migrations (listed but not configured) |
| psycopg2-binary | 2.9.12 | PostgreSQL driver |
| PyMySQL | 1.2.0 | MySQL driver |

### Authentication & Security

| Package | Version | Purpose |
|---------|---------|---------|
| python-jose | 3.5.0 | JWT token creation and validation |
| passlib | 1.7.4 | Password hashing framework |
| bcrypt | 5.0.0 | Bcrypt password hashing algorithm |
| cryptography | 50.0.0 | Cryptographic operations |

### Validation

| Package | Version | Purpose |
|---------|---------|---------|
| pydantic | 2.13.4 | Data validation and settings |
| pydantic_core | 2.46.4 | Pydantic core engine |
| email-validator | 2.3.0 | Email format validation |

### AI & Agent Framework

| Package | Version | Purpose |
|---------|---------|---------|
| langchain | 1.3.14 | LLM application framework |
| langchain-core | 1.5.3 | LangChain core abstractions |
| langchain-protocol | 0.0.18 | LangChain protocol definitions |
| langgraph | 1.2.10 | Agent workflow graphs |
| langgraph-checkpoint | 4.1.1 | State checkpointing for agents |
| langgraph-prebuilt | 1.1.0 | Prebuilt LangGraph components |
| langgraph-sdk | 0.4.2 | LangGraph SDK |
| langsmith | 0.10.16 | LangChain tracing and monitoring |
| openai | 2.53.0 | OpenAI API client |

### HTTP Clients

| Package | Version | Purpose |
|---------|---------|---------|
| httpx | 0.28.1 | Async HTTP client |
| requests | 2.34.2 | HTTP library |
| httpcore | 1.0.9 | HTTP core (httpx dependency) |

### Utilities

| Package | Version | Purpose |
|---------|---------|---------|
| python-dotenv | 1.2.2 | Load .env environment variables |
| PyYAML | 6.0.3 | YAML parsing |
| orjson | 3.11.9 | Fast JSON serialization |
| tenacity | 9.1.4 | Retry logic |
| tqdm | 4.70.0 | Progress bars |

---

## Environment Variables

**File:** `Backend/.env`

| Variable | Description |
|----------|-------------|
| DATABASE_URL | SQLAlchemy database connection string |
| SECRET_KEY | JWT signing secret |
| ALGORITHM | JWT algorithm (e.g. HS256) |
| ACCESS_TOKEN_EXPIRE_MINUTES | Token expiry duration |

---

## Running the Stack

```bash
# Backend
cd Backend && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend
cd Frontend
npm install
npm run dev
```
