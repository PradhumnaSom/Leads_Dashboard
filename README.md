# Smart Leads Dashboard (MERN + TypeScript)

Production-ready full-stack MERN app with JWT auth, RBAC, leads CRUD, advanced filtering, pagination, CSV export, and Docker support.

## Tech Stack

- Frontend: React, TypeScript, TailwindCSS, React Router, Axios, Zustand
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, Zod

## Project Structure

```text
.
├── backend
│   └── src
│       ├── config
│       ├── controllers
│       ├── middleware
│       ├── models
│       ├── routes
│       ├── services
│       ├── types
│       ├── utils
│       └── validators
│   └── tests
├── frontend
│   └── src
│       ├── components
│       ├── hooks
│       ├── layouts
│       ├── pages
│       ├── services
│       ├── store
│       ├── test
│       ├── types
│       └── utils
├── .github
│   └── workflows
│       └── ci.yml
├── docs
│   └── API.md
└── docker-compose.yml
```

## Features

- JWT-based authentication (register, login, profile)
- Role-based access control:
  - Admin
  - Sales user
- Public signup defaults to Sales role (admin public signup is configurable by env policy)
- Secure password hashing with bcrypt
- Leads CRUD with ownership checks
- Combined filter/search/sort pipeline
- Debounced frontend search
- Backend pagination (fixed `10` records/page)
- Pagination metadata (`total`, `page`, `totalPages`, `limit`)
- CSV export with active filters
- Centralized validation + error handling
- Request tracing with `x-request-id` + API/auth rate-limiting
- Responsive SaaS dashboard UI with dark mode
- Loading, empty, and error states
- Dockerized frontend/backend + MongoDB compose

## Local Setup

### Prerequisites

- Node.js 20+
- MongoDB local instance (or Docker)

### 1. Clone and configure env

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Install dependencies

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 3. Run backend

```bash
cd backend
npm run dev
```

### 4. Seed sample data

```bash
cd backend
npm run seed
```

Sample users:

- Admin: `admin@smartleads.com` / `Admin1234`
- Sales: `sales@smartleads.com` / `Sales1234`

### 5. Run frontend

```bash
cd frontend
npm run dev
```

Frontend URL: `http://localhost:5173`
Backend URL: `http://localhost:5000/api/v1`

## Docker Setup

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

Services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://localhost:27017`

## Testing

### Backend tests

```bash
cd backend
npm run test
```

### Frontend tests

```bash
cd frontend
npm run test
```

### Extra quality checks

```bash
npm run lint
npm run format:check
cd backend && npm run typecheck && npm run build
cd ../frontend && npm run typecheck && npm run build
```

## OpenAPI Docs

- Interactive Swagger UI: `http://localhost:5000/api/v1/docs`
- OpenAPI JSON: `http://localhost:5000/api/v1/openapi.json`

Generate spec file locally:

```bash
cd backend
npm run docs:openapi
```

## API Documentation

See [docs/API.md](./docs/API.md).

## Deployment Instructions

### Backend

1. Set production env vars (`NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `ALLOW_PUBLIC_ADMIN_REGISTRATION`).
2. Build and start:

```bash
cd backend
npm install
npm run build
npm run start
```

### Frontend

1. Set `VITE_API_URL` to deployed backend URL.
2. Build and serve static files:

```bash
cd frontend
npm install
npm run build
npm run preview
```

### Container Deployment

- Build images from `backend/Dockerfile` and `frontend/Dockerfile`.
- Use `docker-compose.yml` for local orchestration.
- In production, use managed MongoDB and inject secrets through runtime env vars.

## Notes

- Strict TypeScript mode is enabled.
- `any` has been avoided in application code.
- API follows REST patterns and standard HTTP status codes.
- GitHub Actions CI is configured in `.github/workflows/ci.yml` for backend, frontend, and Docker image builds.
- Husky + lint-staged are configured at workspace root for pre-commit lint/format checks.
