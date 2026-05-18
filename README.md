# GigFlow - Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack (MongoDB, Express, React, Node.js) using TypeScript throughout.

## Features

- **JWT Authentication** - Register/login with bcrypt password hashing and role-based access
- **Leads CRUD** - Create, view, update, and delete leads with full validation
- **Advanced Filtering** - Filter by status, source, search by name/email, sort by date - all combinable
- **Backend Pagination** - 10 leads per page with full pagination metadata
- **Debounced Search** - 400ms debounce on search input for optimal performance
- **CSV Export** - Export filtered leads to CSV with one click
- **Role-Based Access Control** - Admin and Sales User roles with distinct permissions
- **Dark Mode** - System-aware dark/light mode toggle persisted to localStorage
- **Docker** - Full Docker Compose setup for one-command deployment
- **Responsive UI** - Clean, mobile-first design with loading/empty/error states

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, TailwindCSS v4, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Containerization | Docker + Docker Compose |

## RBAC Permissions

| Action | Admin | Sales |
|--------|-------|-------|
| View all leads | Yes | Own leads only |
| Create lead | Yes | Yes |
| Edit any lead | Yes | Own leads only |
| Delete lead | Yes | No |
| Export CSV | Yes | Own leads only |

## Setup Instructions

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- npm

### Local Development

**1. Clone the repo**
```bash
git clone https://github.com/dev-sanidhya/smart-leads-dashboard.git
cd smart-leads-dashboard
```

**2. Backend setup**
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and a strong JWT_SECRET
npm install
npm run dev
```

**3. Frontend setup**
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.

### Docker (Production)

```bash
# At repo root
cp backend/.env.example backend/.env
# Set JWT_SECRET in backend/.env

docker compose up --build
```

App will be available at `http://localhost`.

## API Documentation

Base URL: `http://localhost:5000/api`

### Auth Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login | No |
| GET | `/auth/me` | Get current user | Yes |

#### Register
```json
POST /auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "sales"
}
```

#### Login
```json
POST /auth/login
{
  "email": "john@example.com",
  "password": "secret123"
}
```

Response includes `token` and `user` object. Pass token as `Authorization: Bearer <token>`.

### Lead Endpoints

| Method | Path | Description | Auth | Role |
|--------|------|-------------|------|------|
| GET | `/leads` | List leads (paginated) | Yes | Any |
| GET | `/leads/:id` | Get single lead | Yes | Any |
| POST | `/leads` | Create lead | Yes | Any |
| PUT | `/leads/:id` | Update lead | Yes | Any |
| DELETE | `/leads/:id` | Delete lead | Yes | Admin |
| GET | `/leads/export/csv` | Export as CSV | Yes | Any |

#### Query Parameters (GET /leads)

| Param | Type | Description |
|-------|------|-------------|
| `status` | `New\|Contacted\|Qualified\|Lost` | Filter by status |
| `source` | `Website\|Instagram\|Referral` | Filter by source |
| `search` | string | Search name or email |
| `sort` | `latest\|oldest` | Sort order (default: latest) |
| `page` | number | Page number (default: 1) |
| `limit` | number | Records per page (default: 10, max: 50) |

#### Pagination Response Shape
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "total": 47,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

#### Create / Update Lead
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "New",
  "source": "Instagram",
  "notes": "Interested in enterprise plan"
}
```

## Folder Structure

```
smart-leads-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/        # DB connection
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Auth, role, error
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routers
│   │   ├── types/         # TypeScript interfaces
│   │   └── index.ts       # Entry point
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/      # Login/Register forms
│   │   │   ├── leads/     # Lead-specific components
│   │   │   └── ui/        # Reusable UI primitives
│   │   ├── context/       # AuthContext, ThemeContext
│   │   ├── hooks/         # useLeads, useDebounce
│   │   ├── pages/         # LoginPage, RegisterPage, DashboardPage
│   │   ├── services/      # Axios API client
│   │   └── types/         # Shared TypeScript types
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```
