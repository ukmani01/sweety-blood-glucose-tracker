# Sweety — Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application built with **React (Vite + Tailwind CSS)**, **Node.js (Express)**, **PostgreSQL**, and **Prisma ORM**. It follows a layered architecture with strict separation of concerns, JWT authentication, transactional business-rule enforcement, timezone-safe calendar analytics, automated tests, Docker support, and an importable Postman collection.

---

## 1. Project Overview

Users can create an account, log up to four blood glucose readings per day across structured time slots (`Morning (Fasting)`, `After Breakfast`, `After Lunch`, `After Dinner`), review their full reading history with filtering/sorting/pagination, and inspect **Daily**, **Month-to-Date**, and **Previous Monthly** analytics calculated directly from PostgreSQL.

Every reading is strictly scoped to its authenticated owner—attempting to read, update, or delete another user's reading returns `404 Not Found` (preventing both unauthorized access and resource ID enumeration).

---

## 2. Features

- **Authentication & Security**
  - Registration and login with strong password rules and normalized email uniqueness.
  - Password hashing with `bcryptjs` (pure-JS Blowfish bcrypt; salt rounds configurable via `.env`).
  - JWT Bearer authentication (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`).
  - Protected backend routes and authenticated frontend routes with automatic session hydration and 401 redirect.
  - Security headers (`helmet`), explicit CORS allowlist, centralized error handling, and safe response serialization (no password hashes or secrets exposed).
- **Blood Glucose Management (Full CRUD)**
  - Create, list, view, edit, and delete readings in integer `mg/dL`.
  - Allowed slots: `Morning (Fasting)`, `After Breakfast`, `After Lunch`, `After Dinner`.
  - Enforced server-side + PostgreSQL constraints:
    - Required integer value between `40` and `600` mg/dL.
    - Duplicate slot prevention per user per date (`UNIQUE (user_id, date, time_slot)`).
    - Maximum 4 readings per user per date enforced inside a PostgreSQL transaction using `SELECT ... FOR UPDATE` row locking to prevent race conditions.
    - Future date rejection.
  - History filters (by exact date or `YYYY-MM` month), date sorting (`desc` / `asc`), and server-side pagination.
- **Reports & Analytics**
  - **Daily Report** — Highest, lowest, average (rounded to 1 decimal), total count, and slot-ordered individual readings.
  - **Month-to-Date Report** — From the 1st of the selected month through the selected date (inclusive), with daily average trend chart and daily breakdown table.
  - **Previous Monthly Report** — Complete previous calendar month (handles January → December rollover and leap-year Februaries correctly).
  - Friendly empty states when no data exists in a period.
- **Modern Healthcare SaaS UI**
  - Clean light surfaces with subtle lavender/violet accents, `Inter` typography with `tabular-nums`, Lucide icons, and Recharts area trend visualization.
  - Responsive desktop sidebar and mobile slide-over drawer, responsive table/card switch (zero horizontal overflow), skeleton loaders, confirmation modal for deletes, accessible labels, and toast notifications.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, JavaScript (ES6+), React Router DOM 6, Axios, Tailwind CSS 3, Recharts, Lucide React |
| Backend | Node.js (ESM), Express 4, Prisma ORM 5, PostgreSQL, Zod, JSON Web Token (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan |
| Testing | Vitest, Supertest (backend API tests), React Testing Library + jsdom (frontend form tests) |
| Tooling | npm, dotenv, Nodemon, Docker Compose, Postman v2.1 Collection |

---

## 4. Architecture

### Backend (Layered Separation of Concerns)

`Routes → Middlewares (auth, Zod validation) → Controllers → Services (transactions & business logic) → Repositories (Prisma / PostgreSQL) → Database`

- **Routes** only bind paths, middlewares, and controller handlers.
- **Validators** enforce input schemas and exact business validation messages via Zod.
- **Services** enforce ownership, transactional locking (`FOR UPDATE`), daily limits, duplicate slot rules, and report calculations.
- **Repositories** isolate Prisma queries and serialize PostgreSQL `DATE` values as timezone-safe `YYYY-MM-DD` strings.

### Frontend

- Centralized Axios client (`client/src/services/api.js`) attaches the Bearer token and handles global `401` events.
- Auth and Toast state live in dedicated React Context providers (`AuthContext`, `ToastContext`).
- Reusable components (`ReadingForm`, `SlotIndicatorGrid`, `ReadingsTable`, `GlucoseTrendChart`, `ReportSummaryCards`, `ConfirmModal`, `StatCard`, etc.) keep pages clean and declarative.

---

## 5. Folder Structure

```text
sweety-blood-glucose-tracker/
├── README.md
├── package.json
├── docker-compose.yml
├── postman/
│   ├── Sweety_API_Collection.json
│   └── Sweety_Local_Environment.json
├── server/
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   ├── vitest.config.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   └── migrations/
│   │       ├── migration_lock.toml
│   │       └── 20260101000000_init/
│   │           └── migration.sql
│   ├── src/
│   │   ├── config/          # env.js (Zod validated), prisma.js
│   │   ├── controllers/     # auth, reading, report, health
│   │   ├── middlewares/     # auth, validate, notFound, error
│   │   ├── repositories/    # user, reading
│   │   ├── routes/          # index, auth, reading, report, health
│   │   ├── services/        # auth, reading, report
│   │   ├── utils/           # ApiError, asyncHandler, constants, dateUtils, response
│   │   ├── validators/      # auth, reading, report
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│       ├── setup.js
│       ├── dateUtils.test.js
│       ├── auth.test.js
│       ├── readings.test.js
│       └── reports.test.js
└── client/
    ├── Dockerfile
    ├── nginx.conf
    ├── .env.example
    ├── package.json
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/
    │   └── logo.svg
    └── src/
        ├── assets/
        ├── components/      # common/, layout/, readings/, reports/
        ├── context/         # AuthContext, ToastContext
        ├── hooks/           # useAuth, useToast, useReadings
        ├── layouts/         # AuthLayout, DashboardLayout
        ├── pages/           # Login, Register, Dashboard, Readings, Add, Edit, Reports, Account, NotFound
        ├── services/        # api, authService, readingService, reportService
        ├── styles/          # index.css
        ├── tests/           # setup.js, ReadingForm.test.jsx
        ├── utils/           # constants, dateUtils, validation
        ├── App.jsx
        └── main.jsx
```

---

## 6. Prerequisites

- **Node.js** `>= 18.0.0` and **npm** `>= 9.0.0`
- **PostgreSQL** `>= 13` (uses built-in `gen_random_uuid()`; Docker Compose uses `postgres:16-alpine`)
- Optional: **Docker Desktop** (for one-command setup) and **Postman** (for API testing)

---

## 7. PostgreSQL Setup

### Option A: Local PostgreSQL

Create a database and (optionally) a separate test database:

```sql
CREATE DATABASE sweety_db;
CREATE DATABASE sweety_test;
```

### Option B: Docker Compose (Recommended for Quick Evaluation)

Run PostgreSQL + backend + frontend in one command from the project root:

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- PostgreSQL: `localhost:5432` (`sweety` / `sweety_dev_password` / `sweety_db`)

The server container automatically runs `npx prisma migrate deploy` and the idempotent seed script on startup (set `RUN_SEED=false` to skip seeding).

To stop containers:

```bash
docker compose down
```

---

## 8. Environment Variables

Copy `.env.example` to `.env` in both `server/` and `client/`:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Backend (`server/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `PORT` | Express HTTP port | `5000` |
| `APP_TIMEZONE` | Optional IANA timezone for server "today" date checks (defaults to system local) | `UTC` or `Asia/Kolkata` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:password@localhost:5432/sweety_db?schema=public` |
| `TEST_DATABASE_URL` | Optional separate PostgreSQL DB for Vitest integration tests | `postgresql://postgres:password@localhost:5432/sweety_test?schema=public` |
| `JWT_SECRET` | Random secret string (min 16 chars; use 32+ bytes in production) | Generate via `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor | `12` |
| `CORS_ORIGIN` | Comma-separated allowed browser origins | `http://localhost:5173` |

### Frontend (`client/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend REST API base URL | `http://localhost:5000/api` |

---

## 9. Database Migration Commands

From `server/`:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
```

For applying existing migrations in staging/production/CI without creating new ones:

```bash
npx prisma migrate deploy
```

Note: The included migration (`server/prisma/migrations/20260101000000_init/migration.sql`) creates the `users` and `glucose_readings` tables, foreign key with `ON DELETE CASCADE`, unique constraint on `(user_id, date, time_slot)`, query indexes, and SQL `CHECK` constraints for glucose value (`40–600`) and allowed time slots.

---

## 10. Seed Commands

From `server/` (or root via `npm run seed`):

```bash
npm run seed
```

The seed script is **idempotent** (`upsert` for the demo user and `createMany({ skipDuplicates: true })` for readings), so running it multiple times will not fail or create duplicate rows. It generates realistic sample readings covering the previous two months and the current month up to today (leaving today's `After Dinner` slot open for interactive testing).

---

## 11. Backend Installation & Startup

```bash
cd server
npm install
cp .env.example .env      # Update DATABASE_URL and JWT_SECRET
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev               # Development with Nodemon (http://localhost:5000)
# or: npm start           # Production mode
```

Verify health: `GET http://localhost:5000/api/health`.

---

## 12. Frontend Installation & Startup

```bash
cd client
npm install
cp .env.example .env      # Default: VITE_API_URL=http://localhost:5000/api
npm run dev               # Starts Vite dev server on http://localhost:5173
```

To build for production:

```bash
npm run build
npm run preview
```

---

## 13. Testing Instructions

### Backend Tests (Vitest + Supertest)

1. Run pure unit tests (no database required):
   ```bash
   cd server
   npm run test:unit
   ```
2. Run full integration test suite (requires a running PostgreSQL test database):
   ```bash
   # Ensure TEST_DATABASE_URL points to a dedicated empty/test DB, then apply migrations:
   DATABASE_URL="postgresql://postgres:password@localhost:5432/sweety_test?schema=public" npx prisma migrate deploy
   npm test
   ```
   > **Warning:** `auth.test.js`, `readings.test.js`, and `reports.test.js` clear `glucose_readings` and `users` in `beforeEach`. Always point `TEST_DATABASE_URL` to a dedicated test database, never your primary dev/demo database.

### Frontend Tests (Vitest + React Testing Library)

```bash
cd client
npm test
```

Tests cover `ReadingForm` empty-value validation, `<40` / `>600` range errors, future date rejection, disabled occupied slots, and valid submission payloads.

### Environment Verification Note

The files in this archive were generated and statically verified (JSON parsing, Postman schema validation, relative ESM/JSX import resolution, JS/JSX brace/quote balance checks, route/endpoint parity checks, and SQL/Prisma field alignment). Because Node.js, npm, PostgreSQL, and Docker were **not** available in the generation sandbox, `npm install`, database migrations, seed execution, live server startup, browser console checks, and automated Vitest/Supertest/RTL runs have **not** been executed here and should be run locally using the steps above.

---

## 14. Postman Collection Import Instructions

1. Open **Postman**.
2. Click **Import** and select both files:
   - `postman/Sweety_API_Collection.json`
   - `postman/Sweety_Local_Environment.json`
3. Select the **Sweety Local Environment** in the top-right environment dropdown (confirm `baseUrl` is `http://localhost:5000`).
4. Run **01 - Health Check → Health Check**.
5. Run **02 - Authentication → Login Demo User (Auto-saves JWT)** — a post-response script automatically saves the JWT to `token` in both collection and environment variables.
6. Run requests under **03 - Glucose Readings** and **04 - Reports & Analytics**. Creating a reading automatically saves its UUID to `readingId` for the Get / Update / Delete requests.

Collection variables included: `baseUrl`, `token`, `readingId`, `demoEmail`, `demoPassword`, `testDate`, `testMonth`.

---

## 15. Demo Login Credentials

- **Name:** Demo User
- **Email:** `demo@sweety.app`
- **Password:** `Demo@12345`

*(Generated by `server/prisma/seed.js` as a bcrypt hash; plaintext passwords are never stored in PostgreSQL.)*

---

## 16. API Endpoint Documentation

All responses share a consistent JSON envelope:

- Success: `{ "success": true, "message"?: "...", "data": { ... } }`
- Error: `{ "success": false, "message": "...", "errors"?: [{ "field": "...", "message": "..." }] }`

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & PostgreSQL connectivity status (`200` / `503`) |

### Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`201` / `400` / `409`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT (`200` / `400` / `401`) |
| `GET` | `/api/auth/me` | Bearer JWT | Get authenticated user profile (`200` / `401`) |

### Glucose Readings

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/readings` | Bearer JWT | Create reading (`201` / `400` / `409`) |
| `GET` | `/api/readings` | Bearer JWT | List readings (`date`, `month`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/api/readings/:id` | Bearer JWT | Get reading by UUID (`200` / `400` / `404`) |
| `PUT` | `/api/readings/:id` | Bearer JWT | Update owned reading (`200` / `400` / `404` / `409`) |
| `DELETE` | `/api/readings/:id` | Bearer JWT | Delete owned reading (`200` / `400` / `404`) |

### Reports & Analytics

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reports/daily?date=YYYY-MM-DD` | Bearer JWT | Daily highest, lowest, average (1 decimal), count & individual readings |
| `GET` | `/api/reports/month-to-date?date=YYYY-MM-DD` | Bearer JWT | 1st of month through `date` inclusive + daily trend series |
| `GET` | `/api/reports/monthly?date=YYYY-MM-DD` | Bearer JWT | Full previous calendar month + daily trend series |

### Business Validation Error Messages

| Rule | HTTP Status | Error Message |
| --- | --- | --- |
| Empty glucose value | `400` | `Please enter a glucose value.` |
| Value `< 40` or `> 600` | `400` | `Value must be between 40 and 600 mg/dl.` |
| Non-integer glucose value | `400` | `Glucose value must be a whole number in mg/dL.` |
| Invalid time slot | `400` | `Please select a valid time slot.` |
| Future date | `400` | `Date cannot be in the future.` |
| Duplicate slot on same date | `409` | `You already have an [slot] reading for this date.` |
| More than 4 readings per day | `409` | `You can add only 4 readings per day.` |

---

## 17. Assumptions and Limitations

- **Timezone handling:** Dates are stored as PostgreSQL `DATE` values (no time component) and always serialized as `YYYY-MM-DD` strings using UTC getters to eliminate off-by-one shifts. The server determines "today" using `APP_TIMEZONE` (or the host local timezone when unset); users traveling in a timezone ahead of the server's clock could briefly see their local "today" rejected as a future date unless `APP_TIMEZONE` matches or a client timezone header is added.
- **Units:** All glucose values are stored and displayed as integers in `mg/dL`. Conversion to `mmol/L` is not currently included.
- **Cross-user access response code:** Reading, updating, or deleting another user's reading ID returns `404 Not Found` rather than `403 Forbidden` to avoid leaking valid UUID existence.
- **bcrypt implementation:** `bcryptjs` is used instead of native `bcrypt` so installs and Alpine Docker builds work identically across Windows, macOS, and Linux without C++ compilation toolchains.
- **Reference status badges:** Thresholds (`<70 Low`, `70–140 In Range`, `141–180 Elevated`, `>180 High`) are simplified informational indicators only, not clinical guidance.
- **Token storage:** The SPA stores the JWT in `localStorage` for straightforward local development and Postman interoperability. In hardened production deployments, migrating to `HttpOnly`, `Secure`, `SameSite` cookies with CSRF protection is recommended.

---

## 18. Future Improvements

- `HttpOnly` refresh-token cookie flow and logout token revocation.
- Account editing (name, password change, account deletion) and email verification.
- Optional notes/tags per reading (e.g. meal details, medication, exercise) and CSV/PDF report export.
- `mg/dL` ↔ `mmol/L` display unit toggle with per-user target range thresholds.
- Per-user timezone preference saved on the `users` table for accurate multi-timezone future-date validation.
- Rate limiting on authentication endpoints and GitHub Actions CI running lint, build, and Vitest suites.
