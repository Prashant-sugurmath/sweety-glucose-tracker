# Sweety — Blood Glucose Tracker

A full-stack blood glucose tracking application that enables users to securely record, manage and analyze their daily glucose measurements through an intuitive, responsive interface.

Developed as part of the **Kenpath Junior Full Stack Developer — JavaScript & AI Technical Assignment**.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Supported-2496ED?logo=docker)
![Tests](https://img.shields.io/badge/Tests-28%2F28_Passed-brightgreen)
![Coverage](https://img.shields.io/badge/Coverage-71.38%25-green)

![Sweety Dashboard](docs/screenshots/03-dashboard-light.png)

## Table of Contents

- [Quick Start — Docker](#quick-start--docker)
- [Demo Account](#demo-account)
- [Features and Assignment Requirements](#features-and-assignment-requirements)
- [Technology Stack](#technology-stack)
- [Architecture and Project Structure](#architecture-and-project-structure)
- [Manual Installation](#manual-installation)
- [REST API](#rest-api)
- [Report Calculation Rules](#report-calculation-rules)
- [Database Design](#database-design)
- [Testing](#testing)
- [Screenshots](#screenshots)
- [Troubleshooting](#troubleshooting)
- [Notes and Assumptions](#notes-and-assumptions)
- [Future Improvements](#future-improvements)

---

## Quick Start — Docker

Docker is the recommended way to run Sweety. It automatically configures the React frontend, Express backend and PostgreSQL database.

**Prerequisites:** Git and [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine with Docker Compose.

### 1. Clone the repository

```bash
git clone https://github.com/Prashant-sugurmath/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Configure environment variables

Create a root `.env` file using `.env.docker.example`.

Windows PowerShell:

```powershell
Copy-Item .env.docker.example .env
```

Linux/macOS:

```bash
cp .env.docker.example .env
```

Update the values in `.env`:

```env
POSTGRES_PASSWORD=your_database_password
JWT_SECRET=your_long_random_secret
```

### 3. Build and start the application

Ensure Docker is running, then execute:

```bash
docker compose up --build -d
docker compose ps
```

Docker Compose builds the application images, initializes PostgreSQL and starts all three services.

### 4. Generate demo data

```bash
docker compose exec -e NODE_ENV=development server npm run seed
```

The environment override intentionally enables seeding for local demonstration. Do not use it against production databases.

### 5. Open the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| PostgreSQL | Internal Docker network, port 5432 |

### Useful Docker commands

```bash
docker compose up -d          # Start containers
docker compose ps             # Check status
docker compose logs -f        # View logs
docker compose down           # Stop containers
```

Database records persist across normal container restarts.

**Warning:** `docker compose down -v` permanently deletes the database volume.

---

## Demo Account

After running the seed script, log in using:

| Field | Value |
|---|---|
| Email | `demo@sweety.example` |
| Password | `Sweety@123` |

The seed script generates four daily glucose readings covering the previous two complete calendar months and the current month through today.

It uses transactions and conflict handling to prevent duplicate records and supports repeated execution.

All demo measurements are synthetic and intended for local evaluation only.

---

## Features and Assignment Requirements

### Core Requirements

| Requirement | Implementation |
|---|---|
| React frontend | React, Vite and React Router |
| Node.js backend | Express REST API |
| PostgreSQL database | Relational schema with constraints |
| Registration and login | Name, email and password |
| Secure authentication | bcrypt password hashing and JWT |
| User-specific data isolation | Protected routes and ownership checks |
| Glucose reading management | Create, read, update and delete |
| Daily time slots | Four predefined slots |
| Glucose validation | Integers between 40 and 600 mg/dl |
| Duplicate prevention | One reading per slot per day |
| Daily reading limit | Maximum four readings per user |
| Date validation | Future dates are rejected |
| Daily report | Selected calendar date |
| Month-to-date report | First day of month through selected date |
| Monthly report | Complete previous calendar month |
| Report statistics | Highest, lowest, average and count |
| Average precision | Rounded to one decimal place |
| Daily reading details | Measurements with corresponding time slots |
| User feedback | Validation messages and friendly empty states |

### Supported Time Slots

| Time Slot | Identifier |
|---|---|
| Morning (fasting) | `morning` |
| After breakfast | `after_breakfast` |
| After lunch | `after_lunch` |
| After dinner | `after_dinner` |

### Bonus Features

| Feature | Status |
|---|---|
| Interactive glucose trend charts | Implemented |
| Server-side pagination | Implemented |
| Docker and Docker Compose | Implemented; container startup verified |
| Automated frontend testing | Planned |
| Redis caching | Planned |
| BullMQ background jobs | Planned |
| Doctor and patient role-based access | Planned |

### Additional Features

- Responsive dashboard with light and dark themes.
- Persistent theme preferences.
- Date filtering and historical reading navigation.
- Configurable pagination and page-size selection.
- Loading indicators, success messages and delete confirmation.
- Automated database seeding and backend testing.

### Submission Deliverables

The repository includes application source code, Git commit history, environment templates, database schema, demo seeding, setup instructions, automated backend tests, application screenshot references, notes and future improvements.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, React Router, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, node-postgres (pg) |
| Authentication | JWT, bcrypt |
| HTTP Client | Axios |
| Visualization | Recharts |
| Icons | Lucide React |
| Testing | Jest, Supertest |
| Code Quality | ESLint |
| Containerization | Docker, Docker Compose, Nginx |
| Development Tools | Git, GitHub, Postman |

---

## Architecture and Project Structure

```text
User / Browser
      |
React Frontend
      |
Axios / REST API / JWT
      |
Node.js + Express
      |
Authentication, Validation and Business Logic
      |
Parameterized SQL Queries
      |
PostgreSQL
```

In development, Vite proxies `/api` requests to Express. In Docker, Nginx serves the compiled React application and forwards API requests to the backend container.

```text
sweety-glucose-tracker/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── database/
│   │   └── schema.sql
│   ├── scripts/
│   │   ├── seed.js
│   │   └── testConnection.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── docs/
│   └── screenshots/
├── compose.yaml
├── .env.docker.example
├── .gitignore
└── README.md
```

---

## Manual Installation

Use this method if you prefer running the application without Docker.

**Prerequisites:** Node.js 22, npm, PostgreSQL, Git and optionally pgAdmin.

### 1. Clone and install backend dependencies

```bash
git clone https://github.com/Prashant-sugurmath/sweety-glucose-tracker.git
cd sweety-glucose-tracker/server
npm ci
```

### 2. Configure the backend

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_NAME=sweety_db
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
APP_TIMEZONE=Asia/Kolkata
```

Replace the password and JWT secret with your own values.

To generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Initialize PostgreSQL

Ensure PostgreSQL is running. From the `server` directory:

```bash
psql -U postgres -d postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -d sweety_db -f database/schema.sql
```

Alternatively, using pgAdmin:

1. Connect to PostgreSQL and create `sweety_db`.
2. Open the Query Tool for the newly created database.
3. Execute the contents of `server/database/schema.sql`.

### 4. Verify the database and start the backend

```bash
npm run db:check
npm run seed
npm run dev
```

The seed command is optional but recommended for evaluating reports and pagination.

Backend: http://localhost:5000

### 5. Start the frontend

Open another terminal from the project root:

```bash
cd client
npm ci
npm run dev
```

Open **http://localhost:5173** and log in using the demo credentials or register a new account.

Keep both terminals running.

The frontend uses `/api` by default. An optional `VITE_API_URL` environment variable can override the API base URL.

**Note:** Stop Docker containers before running the manual development servers if they use the same ports. Never commit actual `.env` files or secrets.

---

## REST API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Register a user | No |
| POST | `/auth/login` | Authenticate a user | No |
| GET | `/readings` | Retrieve paginated readings | Yes |
| POST | `/readings` | Create a reading | Yes |
| PUT | `/readings/:id` | Update a reading | Yes |
| DELETE | `/readings/:id` | Delete a reading | Yes |
| GET | `/reports/daily?date=YYYY-MM-DD` | Daily report | Yes |
| GET | `/reports/month-to-date?date=YYYY-MM-DD` | Month-to-date report | Yes |
| GET | `/reports/monthly?date=YYYY-MM-DD` | Previous month report | Yes |

Protected endpoints require the JWT returned during authentication:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Login Example

`POST /api/auth/login`

```json
{
  "email": "demo@sweety.example",
  "password": "Sweety@123"
}
```

### Pagination

The readings API uses PostgreSQL `LIMIT` and `OFFSET` to retrieve only the requested page.

| Parameter | Description | Default |
|---|---|---|
| `page` | Page number | `1` |
| `limit` | Records per page (maximum 100) | `10` |
| `date` | Optional date filter | All dates |

Example:

```http
GET /api/readings?page=2&limit=10
```

The response includes the current page's readings, record count and pagination metadata.

All queries remain restricted to the authenticated user.

---

## Report Calculation Rules

For a selected date of **15 October 2026**:

| Report | Date Range |
|---|---|
| Daily | 15 October 2026 |
| Month-to-date | 1–15 October 2026 |
| Previous month | 1–30 September 2026 |

Each report returns the highest, lowest and average glucose measurements, total reading count and individual readings.

For example, measurements of 100, 130, 160 and 140 mg/dl produce:

| Statistic | Result |
|---|---:|
| Highest | 160 mg/dl |
| Lowest | 100 mg/dl |
| Average | 132.5 mg/dl |
| Count | 4 |

PostgreSQL window functions retrieve statistics and individual measurements in a single report query.

Charts display separate series for each time slot. Missing readings are not treated as zero, and empty periods display a friendly empty state.

---

## Database Design

The PostgreSQL schema is available at [`server/database/schema.sql`](server/database/schema.sql).

```text
USERS                         READINGS
-------------------           -------------------
id (PK)                       id (PK)
name                    ┌───> user_id (FK)
email                   │     reading_date
password_hash           │     time_slot
     │                  │     glucose_value
     └──────────────────┘     created_at
                              updated_at
```

One user can have multiple glucose readings.

A composite unique constraint on `(user_id, reading_date, time_slot)` prevents duplicate daily slots.

Security and data integrity are maintained through bcrypt password hashing, JWT authentication, ownership checks, parameterized SQL queries, backend validation and database constraints.

---

## Testing

The backend uses Jest and Supertest for API integration tests and date utility unit tests.

### Backend Test Setup

Create a dedicated PostgreSQL test database and initialize its schema.

From the `server` directory:

```bash
psql -U postgres -d postgres -c "CREATE DATABASE sweety_test_db;"
psql -U postgres -d sweety_test_db -f database/schema.sql
```

Alternatively, create the test database and execute the schema using pgAdmin.

Copy the backend `.env` configuration to `server/.env.test` and change:

```env
NODE_ENV=test
DB_NAME=sweety_test_db
JWT_SECRET=local_test_secret_not_for_production
```

Retain the other database connection and application settings.

**Important:** Always use a separate test database because automated test cleanup may delete existing records.

### Run Backend Tests

From the `server` directory:

```bash
npm ci
npm test
npm run test:coverage
```

For watch mode:

```bash
npm run test:watch
```

### Frontend Verification

From the `client` directory:

```bash
npm ci
npm run lint
npm run build
```

### Independent Verification Results

The submitted application commit was independently cloned and tested against a fresh PostgreSQL 16 database on 25 December 2026.

| Verification | Result |
|---|---|
| Frontend and backend installation | Passed |
| Database initialization | Passed |
| Demo seeding | 344 readings |
| Backend test suites | 2/2 passed |
| Backend automated tests | 28/28 passed |
| Statement coverage | 71.38% |
| Frontend lint and build | Passed |
| Demo login | Passed |
| Glucose readings API | Passed |
| All three report APIs | Passed |
| Frontend HTTP availability | HTTP 200 |

Docker image builds and container startup were verified during local development. Docker execution and interactive browser testing were not independently verified in the above test run.

### Suggested Manual Checks

- Register, log in and verify user-specific data isolation.
- Create, edit and delete glucose readings.
- Attempt invalid values, duplicate slots and future dates.
- Browse historical readings using pagination.
- Generate all three report types and verify empty states.
- Switch themes and check responsive layouts.
- Restart Docker containers and verify database persistence.

---

## Screenshots

### Authentication

| Login | Registration |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Registration](docs/screenshots/02-register.png) |

### Dashboard — Dark Mode

![Dark Dashboard](docs/screenshots/04-dashboard-dark.png)

### Glucose Reading Management

![Glucose Readings](docs/screenshots/05-glucose-readings.png)

### Historical Readings and Pagination

![Pagination](docs/screenshots/06-pagination.png)

### Daily Report

![Daily Report](docs/screenshots/07-daily-report.png)

### Month-to-Date Report

![Month-to-Date Report](docs/screenshots/08-month-to-date-report.png)

### Previous Calendar Month Report

![Previous Month Report](docs/screenshots/09-monthly-report.png)

### Empty States and Validation

| Empty State | Input Validation |
|---|---|
| ![Empty State](docs/screenshots/10-empty-state.png) | ![Validation](docs/screenshots/11-validation.png) |

### Docker Deployment

![Docker Containers](docs/screenshots/13-docker.png)

---

## Troubleshooting

| Issue | Solution |
|---|---|
| Docker fails to start | Ensure Docker is running; verify virtualization and WSL 2 on Windows |
| Containers fail to start | Run `docker compose logs` |
| Port already in use | Stop existing services on ports 5000 or 5173 |
| Database connection fails | Check PostgreSQL credentials and run `npm run db:check` from `server` |
| Database tables are missing | Execute `server/database/schema.sql` against the configured database |
| Demo login fails | Run the seed script against the correct database |
| Docker changes are not reflected | Run `docker compose up --build -d` |
| Reports are empty | Select a date with readings or generate demo data |

Docker initializes the schema when the database volume is first created. Existing volumes are not automatically reinitialized when the schema changes.

---

## Notes and Assumptions

- Glucose measurements are stored as integers in mg/dl.
- Each user can record one measurement per predefined daily time slot, with a maximum of four readings per day.
- Future dates are not permitted.
- The default application timezone is `Asia/Kolkata`.
- Monthly reports represent the complete calendar month preceding the selected date.
- Report averages are rounded to one decimal place.
- Missing measurements are not interpreted as zero.
- Docker and manual installations maintain separate databases.
- Demo measurements are synthetic and intended for evaluation only.
- The application currently supports individual user accounts.
- Sweety is a glucose tracking tool, not a medical diagnostic or treatment recommendation system.

---

## Future Improvements

- Automated frontend testing using Vitest and React Testing Library.
- Additional pagination, controller and end-to-end tests.
- Redis report caching with cache invalidation.
- BullMQ background jobs and scheduled reminders.
- Doctor and patient role-based access with authorized data sharing.
- CSV/PDF report exports and configurable user timezones.
- Production security improvements, HTTPS, rate limiting, CI/CD, monitoring and database backups.

These are planned improvements, not completed functionality.

---

## Author

**Prashant Sugurmath**

Computer Science Engineering — Artificial Intelligence & Machine Learning

[GitHub Profile](https://github.com/Prashant-sugurmath) | [Project Repository](https://github.com/Prashant-sugurmath/sweety-glucose-tracker)

Developed as part of the **Kenpath Junior Full Stack Developer — JavaScript & AI Technical Assignment**.