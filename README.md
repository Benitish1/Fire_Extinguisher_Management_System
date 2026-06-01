# 🔥 FEMS — Fire Extinguisher Management System

An enterprise-grade, full-stack **JavaScript microservices** platform that helps fire-safety
companies manage customers, extinguisher registrations, expiry tracking, inspections, automated
reminders, compliance reporting, and escalation of customers who ignore expiry warnings.

Built with **Node.js / Express / PostgreSQL / Sequelize** on the backend and **React + Vite +
Tailwind** on the frontend. Light & dark mode included. **No Docker** — runs directly on local
PostgreSQL.

---

## 🏗️ Architecture

```
                         ┌──────────────────────┐
   React + Vite (5173) ──►   API Gateway (4000)  │  JWT validation · rate limit · routing
                         └──────────┬───────────┘
        ┌───────────────┬───────────┼───────────┬───────────────┬────────────────┐
        ▼               ▼           ▼           ▼               ▼                ▼
   auth (8001)   customer (8002) exting. (8003) notif. (8004) maint. (8005) escal. (8006)
                                                                          reporting (8007)
        │               │           │           │               │                │
        └───────────────┴───────────┴─────┬─────┴───────────────┴────────────────┘
                                           ▼
                              one shared PostgreSQL DB:  fems_db
                       (each service owns its own tables within it)
```

All services share a **single PostgreSQL database (`fems_db`)** — each service defines and owns its
own tables inside it (no cross-service table collisions). Every service still has its own
`package.json`, Express server, config, validation, logging and centralized error handling. Shared
concerns (DB factory, logger, JWT, RBAC, validation, error handling, rate limiting) live in a local
workspace package `@fems/shared`.

### Services
| Service | Port | Database | Tables it owns / Responsibility |
|---|---|---|---|
| api-gateway | 4000 | — | Single entry point, JWT verify + identity injection, rate limiting, routing |
| auth-service | 8001 | `fems_db` | `users`, `otps`, `refresh_tokens`, `audit_logs` — register, login, JWT + refresh, OTP, RBAC, user mgmt |
| customer-service | 8002 | `fems_db` | `customers`, `customer_activities` — CRUD, soft delete, search, pagination, history |
| extinguisher-service | 8003 | `fems_db` | `extinguishers`, `inspection_records` — registration, status lifecycle, QR codes, expiry tracking |
| notification-service | 8004 | `fems_db` | `notifications` — email (nodemailer), SMS sim, in-app, **cron reminders (30/14/7-day + final)**, tracking |
| maintenance-service | 8005 | `fems_db` | `maintenance_requests`, `maintenance_records` — inspections, recharge, technician notes, appointments |
| escalation-service | 8006 | `fems_db` | `escalation_cases`, `escalation_activities` — auto escalation, **police report generation**, admin alerts |
| reporting-service | 8007 | `fems_db` | `generated_reports` — dashboard analytics, chart data, **PDF + CSV exports** |

---

## 🧰 Tech Stack

**Backend:** Node.js, Express, PostgreSQL, Sequelize, JWT (+refresh), Joi, bcryptjs, Winston,
Nodemailer, node-cron, Helmet, CORS, express-rate-limit, qrcode, pdfkit.

**Frontend:** React 18, Vite, Tailwind CSS (light/dark), Axios (with refresh interceptor),
React Router, Context API, Recharts, Lucide icons, Framer Motion, react-hot-toast.

---

## ✅ Prerequisites

- **Node.js 18+** (tested on Node 25)
- **PostgreSQL 13+** running locally (e.g. via **pgAdmin**) — **no Docker required**

---

## 🚀 Getting Started

> The project is split into two **independent** projects: `backend/` and `frontend/`.
> Set them up in separate terminals.

### 1. Backend

```bash
cd backend

# Install all service + shared dependencies (npm workspaces)
npm install            # or: npm run install:all

# Generate each service's .env from its .env.example
npm run setup:env
```

Then **edit the database credentials** in each `backend/services/*/.env`
(`DB_USER`, `DB_PASSWORD`) to match your local PostgreSQL. The default is `postgres` / `postgres`.

> ⚠️ Keep `JWT_SECRET` and `INTERNAL_API_KEY` **identical across all services** (the generated
> `.env` files already share the same defaults — change them once for production).

#### Create the database

Create one database called **`fems_db`** in **pgAdmin** — every service shares it and creates its
own tables on first run.

…or use the helper script (set your Postgres password first):

```powershell
# PowerShell
$env:PGUSER="postgres"; $env:PGPASSWORD="yourpassword"; npm run db:create
```

#### Seed demo data

```bash
npm run seed
```

#### Run all services

From the `backend/` directory:

```bash
# Option A — one window per service (Windows): opens 8 terminals
npm run dev

# Option B — all services multiplexed in a single, color-coded terminal
npm run dev:mux        # same as: npm start
```

Verify the gateway: open <http://localhost:4000/health>

#### Run a single service

Useful when you've only changed one service and don't want to restart everything:

```bash
npm run dev:gateway        # api-gateway      (4000)
npm run dev:auth           # auth-service     (8001)
npm run dev:customer       # customer-service (8002)
npm run dev:extinguisher   # extinguisher     (8003)
npm run dev:notification   # notification     (8004)
npm run dev:maintenance    # maintenance      (8005)
npm run dev:escalation     # escalation       (8006)
npm run dev:reporting      # reporting        (8007)
```

> Each service runs with hot-reload (`node --watch`), so file changes restart that service automatically.

### 2. Frontend

```bash
cd frontend
cp .env.example .env       # VITE_API_URL defaults to http://localhost:4000
npm install
npm run dev                # http://localhost:5173
```

---

## 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@fems.io` | `Admin123!` |
| Safety Officer (Employee) | `officer@fems.io` | `Officer123!` |
| Customer | `customer@fems.io` | `Customer123!` |

> New self-registered users go through **OTP email verification**. With no SMTP configured,
> the notification-service uses an **Ethereal** test inbox and logs a preview URL; the OTP is also
> printed in the auth-service console in development.

---

## ✨ Key Features

- **Strict role-based access control** — separate Admin / Employee / Customer dashboards.
- **Secure auth** — JWT access + refresh tokens, bcrypt hashing, session invalidation on logout,
  OTP email verification (5-min expiry, resend, attempt limit), forgot/reset password.
- **Extinguisher lifecycle** — Active / Expiring Soon / Expired / Renewed / Replaced / Reported,
  auto-computed from expiry dates, with **QR codes** and inspection history.
- **Automated reminders** — node-cron sweeps at 30 / 14 / 7 days before expiry + post-expiry final
  warning, across Email / SMS-sim / in-app, with full delivery tracking.
- **Escalation** — ignored reminders auto-create cases, flag customers non-compliant, generate a
  downloadable **police report**, and notify admins.
- **Maintenance** — schedule inspections/recharges/replacements, technician notes, customer
  requests and appointment confirmation; completion syncs back to the extinguisher.
- **Reporting** — analytics dashboard, Recharts visualisations, and **PDF + CSV exports**.
- **Modern UI** — responsive enterprise design, **light/dark mode** (persisted), skeletons, toasts,
  smooth animations, real-time notification badge.

---

## 📁 Project Structure

```
FEMS/
├── backend/
│   ├── package.json            # workspaces orchestration (no frontend references)
│   ├── scripts/                # setup-env, create-databases, start-backend.bat
│   ├── shared/                 # @fems/shared — DB, logger, JWT, RBAC, errors, validation
│   └── services/
│       ├── api-gateway/
│       ├── auth-service/
│       ├── customer-service/
│       ├── extinguisher-service/
│       ├── notification-service/
│       ├── maintenance-service/
│       ├── escalation-service/
│       └── reporting-service/
└── frontend/                   # self-contained React + Vite app
    └── src/{api,components,context,hooks,pages,routes,utils}
```

Each backend service: `src/{config,controllers,routes,services,models,middlewares,validations,utils}`
+ `app.js` / `server.js`.

---

## 🔒 Notes

- The gateway strips client-supplied identity headers and injects verified ones, so downstream
  services trust `x-user-*` only from the gateway.
- Internal service-to-service routes (e.g. OTP email) are protected by `INTERNAL_API_KEY` and
  blocked from public exposure at the gateway.
- All responses use a consistent envelope: `{ success, message, data, meta }`.
```
