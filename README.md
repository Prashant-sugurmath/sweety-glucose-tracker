# Sweety — Blood Glucose Tracker

A secure, responsive full-stack application for recording, managing and analyzing daily blood glucose measurements.

Developed as part of the **Kenpath Junior Full Stack Developer — JavaScript & AI Technical Assignment**.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-REST_API-000000?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Supported-2496ED?logo=docker&logoColor=white)
![Tests](https://img.shields.io/badge/Backend_Tests-28_Passed-brightgreen)

---

## Table of Contents

- [Overview](#overview)
- [Quick Start — Docker](#quick-start--docker-recommended)
- [Demo Account](#demo-account)
- [Features](#features)
- [Assignment Requirements](#assignment-requirements)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Manual Installation](#manual-installation-without-docker)
- [Environment Variables](#environment-variables)
- [REST API](#rest-api)
- [Pagination](#pagination)
- [Report Calculation Rules](#report-calculation-rules)
- [Database Design](#database-design)
- [Demo Data Seeding](#demo-data-seeding)
- [Testing](#testing)
- [Security](#security)
- [Screenshots](#screenshots)
- [Troubleshooting](#troubleshooting)
- [Notes and Assumptions](#notes-and-assumptions)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

Sweety helps users maintain a structured record of their blood glucose measurements throughout the day.

Users can securely create an account, record glucose readings across four predefined daily time slots, manage historical measurements and analyze trends through statistical reports and interactive charts.

The application emphasizes:

- Secure authentication and user-specific data isolation.
- Reliable input validation and database integrity.
- Simple and intuitive glucose tracking.
- Accurate calendar-based reports.
- Responsive design with light and dark themes.
- Reproducible application setup using Docker.

---

## Quick Start — Docker (Recommended)

Docker is the easiest way to run Sweety. It automatically configures the frontend, backend and PostgreSQL database.

There is no need to manually install Node.js, npm or PostgreSQL when using this method.

### Prerequisites

- Git
- Docker Desktop or Docker Engine with Docker Compose

Download Docker Desktop: https://www.docker.com/products/docker-desktop/

Ensure Docker is running before continuing.

### Step 1 — Clone the repository

```bash
git clone https://github.com/Prashant-sugurmath/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### Step 2 — Configure environment variables

Create a root `.env` file using the provided `.env.docker.example` template.

**Windows PowerShell:**

```powershell
Copy-Item .env.docker.example .env
```

**Linux/macOS:**

```bash
cp .env.docker.example .env
```

Open the `.env` file and configure:

```env
POSTGRES_PASSWORD=your_database_password
JWT_SECRET=your_long_random_secret
```

Replace both placeholders with your own values.

### Step 3 — Build and start the application

From the project root:

```bash
docker compose up --build -d
```

Docker automatically:

- Downloads the PostgreSQL image.
- Builds the Express backend image.
- Builds the React production application.
- Configures Nginx.
- Creates an internal Docker network.
- Initializes the PostgreSQL database schema.
- Creates persistent database storage.
- Starts all three application services.

The first build may take a few minutes.

### Step 4 — Verify container status

```bash
docker compose ps
```

The PostgreSQL, backend and frontend containers should be running.

### Step 5 — Generate demo data

```bash
docker compose exec -e NODE_ENV=development server npm run seed
```

This creates a demonstration account and generates synthetic glucose readings.

The environment override is intentional because the seed script prevents accidental execution in production environments. Use this command only for local demonstration databases.

### Step 6 — Open the application

Visit:

**http://localhost:5173**

Log in using the demo credentials below, or register a new account.

### Application Services

| Service | Address |
|---|---|
| React frontend | http://localhost:5173 |
| Express backend | http://localhost:5000 |
| REST API | http://localhost:5000/api |
| PostgreSQL | Internal Docker network, port 5432 |

### Useful Docker Commands

| Command | Description |
|---|---|
| `docker compose up -d` | Start existing containers |
| `docker compose up --build -d` | Rebuild and start |
| `docker compose ps` | Check container status |
| `docker compose logs -f` | View application logs |
| `docker compose logs server` | View backend logs |
| `docker compose restart server` | Restart the backend |
| `docker compose down` | Stop and remove containers |

Database records are preserved across normal container restarts through a persistent Docker volume.

**Warning:** Running `docker compose down -v` permanently deletes the Docker database volume and its stored records.

---

## Demo Account

After running the seed script, use the following credentials:

| Field | Value |
|---|---|
| Email | `demo@sweety.example` |
| Password | `Sweety@123` |

The demonstration account contains synthetic glucose readings covering:

- The previous two complete calendar months.
- The current calendar month through today.
- Four daily glucose measurement slots.

This allows reviewers to immediately explore the dashboard, historical readings, pagination, reports and trend charts.

All generated measurements are synthetic and do not represent real patient data.

These credentials are intended for local demonstration only.

---

## Features

### Authentication and Security

- User registration using name, email and password.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected frontend routes.
- Protected backend API endpoints.
- User-specific data isolation.
- Authentication and input validation.
- Logout functionality.

### Glucose Tracking

- Create glucose readings.
- View historical glucose readings.
- Update existing readings.
- Delete readings with confirmation.
- Filter readings by selected date.
- View readings across all dates.
- Server-side pagination.
- Configurable records per page.
- Automatic pagination adjustment after deletion.
- Clear success and error messages.

### Supported Daily Time Slots

| Time slot | Description |
|---|---|
| Morning (fasting) | Morning fasting glucose measurement |
| After breakfast | Post-breakfast measurement |
| After lunch | Post-lunch measurement |
| After dinner | Post-dinner measurement |

### Business Rules

- Glucose values must be integers.
- Accepted glucose range: 40–600 mg/dl, inclusive.
- A reading must belong to a valid calendar date.
- Future dates are not permitted.
- Each user can record only one reading per time slot per day.
- A maximum of four readings is allowed per user per day.
- Users can only access and modify their own readings.
- Validation is enforced by the backend, with database constraints protecting data integrity.

### Reports and Analytics

- Daily reports.
- Month-to-date reports.
- Previous calendar month reports.
- Highest glucose measurement.
- Lowest glucose measurement.
- Average glucose rounded to one decimal place.
- Total reading count.
- Daily readings displayed with their corresponding time slots.
- Interactive glucose trend charts.
- Separate chart series for each time slot.
- Friendly empty states when no readings are available.

### User Experience

- Responsive dashboard.
- Light and dark themes.
- Persistent theme preferences.
- Loading indicators.
- Friendly error messages.
- Custom application branding and favicon.
- Accessible form controls and navigation labels.
- Date-based navigation.
- Reusable frontend components.

### Developer Experience

- Docker Compose support.
- Automatic database initialization.
- Environment variable templates.
- Demo database seed script.
- Automated backend tests.
- Backend test coverage reports.
- Frontend linting.
- Production frontend build.
- Organized frontend and backend architecture.

---

## Assignment Requirements

### Core Requirements

| Requirement | Implementation |
|---|---|
| Node.js backend | Implemented using Express.js |
| PostgreSQL database | Implemented |
| React frontend | Implemented using React and Vite |
| User registration | Implemented |
| User login | Implemented |
| Secure password storage | Implemented using bcrypt |
| User-specific data access | Implemented using JWT and ownership checks |
| Create glucose readings | Implemented |
| View glucose readings | Implemented |
| Update glucose readings | Implemented |
| Delete glucose readings | Implemented |
| Four predefined daily slots | Implemented |
| Integer glucose values | Implemented |
| Glucose range of 40–600 mg/dl | Implemented |
| Duplicate daily slot prevention | Implemented |
| Maximum four readings per day | Implemented |
| Future-date prevention | Implemented |
| Daily report | Implemented |
| Month-to-date report | Implemented |
| Previous calendar month report | Implemented |
| Highest and lowest readings | Implemented |
| Average rounded to one decimal | Implemented |
| Total reading count | Implemented |
| Friendly empty states | Implemented |
| Clear validation messages | Implemented |

### Bonus Features

| Bonus feature | Status |
|---|---|
| Interactive glucose trend charts | Implemented |
| Server-side pagination | Implemented |
| Docker and Docker Compose | Implemented; container startup verified |
| Automated frontend testing | Planned |
| Redis caching | Planned |
| BullMQ background jobs | Planned |
| Doctor and patient role-based access | Planned |

### Submission Deliverables

| Deliverable | Status |
|---|---|
| GitHub repository | Available |
| Meaningful Git commit history | Maintained during development |
| Application setup instructions | Documented |
| Database initialization instructions | Documented |
| Environment variable templates | Provided |
| Demo database seeding | Implemented |
| Automated test instructions | Documented |
| Screenshots or demonstration recording | Pending |
| Notes and assumptions | Documented |
| Future improvements | Documented |

Repository: https://github.com/Prashant-sugurmath/sweety-glucose-tracker

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS, CSS custom properties |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database client | node-postgres (pg) |
| Authentication | JSON Web Tokens (JWT) |
| Password hashing | bcrypt |
| HTTP client | Axios |
| Data visualization | Recharts |
| Icons | Lucide React |
| Backend testing | Jest, Supertest |
| Code quality | ESLint |
| Containerization | Docker, Docker Compose |
| Web server | Nginx |
| Version control | Git, GitHub |
| API development and testing | Postman |

---

## Application Architecture

### System Architecture

```text
                   User / Browser
                         |
                         v
              React Frontend (Vite)
                         |
                  Axios HTTP Client
                         |
                    REST API / JWT
                         |
                         v
               Node.js + Express.js
                         |
           +-------------+-------------+
           |             |             |
      Authentication  Validation   Controllers
           |             |             |
           +-------------+-------------+
                         |
                Parameterized SQL
                         |
                         v
                 PostgreSQL Database
```

### Docker Architecture

```text
                  User / Browser
                         |
                  localhost:5173
                         |
       +-----------------+-----------------+
       |         Docker Compose            |
       |                                   |
       |     React + Nginx Container       |
       |              Port 80              |
       |                 |                 |
       |              /api/*               |
       |                 v                 |
       |       Express API Container       |
       |             Port 5000             |
       |                 |                 |
       |                 v                 |
       |       PostgreSQL Container        |
       |             Port 5432             |
       |                 |                 |
       |                 v                 |
       |        Persistent DB Volume       |
       +-----------------------------------+
```

The frontend communicates with the Express REST API through Axios.

The backend is responsible for authentication, authorization, validation, business logic and database operations.

PostgreSQL stores user accounts and glucose measurements with relational constraints.

In the Docker environment, Nginx serves the compiled React application and proxies API requests to the Express container.

---

## Project Structure

```text
sweety-glucose-tracker/
|
|-- client/
|   |-- public/
|   |   `-- sweety.svg
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- index.css
|   |   `-- main.jsx
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- nginx.conf
|   |-- vite.config.js
|   |-- index.html
|   |-- package.json
|   `-- package-lock.json
|
|-- server/
|   |-- database/
|   |   `-- schema.sql
|   |-- scripts/
|   |   |-- seed.js
|   |   `-- testConnection.js
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- routes/
|   |   |-- utils/
|   |   |-- validators/
|   |   |-- app.js
|   |   `-- server.js
|   |-- tests/
|   |   |-- integration/
|   |   |-- unit/
|   |   `-- setup.js
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- package.json
|   `-- package-lock.json
|
|-- compose.yaml
|-- .env.docker.example
|-- .gitignore
`-- README.md
```

### Folder Responsibilities

| Directory | Responsibility |
|---|---|
| `client/src/api` | Axios configuration and API services |
| `client/src/components` | Reusable UI components |
| `client/src/context` | Authentication and theme state |
| `client/src/pages` | Application pages |
| `client/src/utils` | Frontend utility functions |
| `server/src/config` | Database configuration |
| `server/src/controllers` | Request handling and business logic |
| `server/src/middleware` | Authentication and error handling |
| `server/src/routes` | REST API route definitions |
| `server/src/validators` | Request validation |
| `server/src/utils` | Backend utility functions |
| `server/database` | PostgreSQL schema |
| `server/scripts` | Database seeding and connection utilities |
| `server/tests` | Automated backend tests |

---

## Manual Installation (Without Docker)

Use this method if you prefer running the application directly on your machine.

### Prerequisites

- Node.js 22 or a compatible supported version
- npm
- PostgreSQL
- Git
- pgAdmin (optional)

### Step 1 — Clone the repository

```bash
git clone https://github.com/Prashant-sugurmath/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### Step 2 — Install backend dependencies

```bash
cd server
npm ci
```

### Step 3 — Configure backend environment variables

Create a `.env` file inside the `server` directory.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux/macOS:**

```bash
cp .env.example .env
```

Configure the following values:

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

Replace the database password and JWT secret with your own values.

### Step 4 — Initialize PostgreSQL

Ensure PostgreSQL is running.

Create a database named `sweety_db`.

```sql
CREATE DATABASE sweety_db;
```

The database schema is located at:

```text
server/database/schema.sql
```

#### Option A — Using pgAdmin

1. Open pgAdmin.
2. Connect to your PostgreSQL server.
3. Create a database named `sweety_db`.
4. Select the newly created database.
5. Open the Query Tool.
6. Open `server/database/schema.sql`.
7. Execute the SQL script.

#### Option B — Using the PostgreSQL command line

From the `server` directory:

```bash
psql -U postgres -d sweety_db -f database/schema.sql
```

### Step 5 — Verify database connectivity

```bash
npm run db:check
```

Ensure the database connection succeeds before continuing.

### Step 6 — Generate demo data

```bash
npm run seed
```

This step is optional but recommended for evaluating reports, charts and pagination.

### Step 7 — Start the backend

```bash
npm run dev
```

The backend will be available at:

http://localhost:5000

Keep this terminal running.

### Step 8 — Start the frontend

Open a second terminal from the project root.

```bash
cd client
npm ci
npm run dev
```

The frontend will be available at:

http://localhost:5173

### Step 9 — Open Sweety

Open http://localhost:5173 in your browser.

Register a new account or log in using the seeded demo credentials.

Keep both the frontend and backend terminals running.

**Note:** Stop the Docker containers before starting the manual development servers if they are using the same ports.

---

## Environment Variables

### Backend Environment Variables

File location: `server/.env`

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `DB_HOST` | PostgreSQL hostname | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | Your password |
| `DB_NAME` | Application database | `sweety_db` |
| `JWT_SECRET` | JWT signing secret | Random secret |
| `JWT_EXPIRES_IN` | Token expiration duration | `1d` |
| `CLIENT_URL` | Allowed frontend origin | `http://localhost:5173` |
| `APP_TIMEZONE` | Application timezone | `Asia/Kolkata` |

### Docker Environment Variables

File location: `.env` in the project root.

| Variable | Description |
|---|---|
| `POSTGRES_PASSWORD` | Docker PostgreSQL password |
| `JWT_SECRET` | JWT signing secret |

Docker Compose supplies the remaining backend configuration automatically.

### Optional Frontend Environment Variable

| Variable | Description |
|---|---|
| `VITE_API_URL` | Override the default `/api` base URL |

By default, the frontend uses `/api`.

During development, Vite proxies requests to the local Express server. In Docker, Nginx forwards requests to the backend container.

### Generate a Secure JWT Secret

If Node.js is installed:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Never commit actual environment files, database passwords or JWT secrets to version control.

---

## REST API

Base URL:

```text
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a user | No |
| POST | `/auth/login` | Authenticate a user | No |

### Glucose Reading Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/readings` | Retrieve paginated readings | Required |
| POST | `/readings` | Create a reading | Required |
| PUT | `/readings/:id` | Update a reading | Required |
| DELETE | `/readings/:id` | Delete a reading | Required |

### Report Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/reports/month-to-date?date=YYYY-MM-DD` | Month-to-date report |
| GET | `/reports/monthly?date=YYYY-MM-DD` | Previous calendar month report |

All report endpoints require authentication.

### Authentication Header

Protected endpoints require a valid JWT:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example — Register a User

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Demo User",
  "email": "user@example.com",
  "password": "Example@123"
}
```

### Example — Login

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "demo@sweety.example",
  "password": "Sweety@123"
}
```

Use the returned JWT token to access protected endpoints.

### Example — Retrieve Readings

```http
GET /api/readings?page=1&limit=10
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example — Retrieve Readings for a Selected Date

```http
GET /api/readings?date=2026-10-15&page=1&limit=10
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example — Generate a Daily Report

```http
GET /api/reports/daily?date=2026-10-15
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example — Daily Report Response

Illustrative response:

```json
{
  "reportType": "daily",
  "startDate": "2026-10-15",
  "endDate": "2026-10-15",
  "highest": 160,
  "lowest": 100,
  "average": 132.5,
  "count": 4,
  "readings": [
    {
      "id": 1,
      "reading_date": "2026-10-15",
      "time_slot": "morning",
      "glucose_value": 100
    },
    {
      "id": 2,
      "reading_date": "2026-10-15",
      "time_slot": "after_breakfast",
      "glucose_value": 130
    },
    {
      "id": 3,
      "reading_date": "2026-10-15",
      "time_slot": "after_lunch",
      "glucose_value": 160
    },
    {
      "id": 4,
      "reading_date": "2026-10-15",
      "time_slot": "after_dinner",
      "glucose_value": 140
    }
  ]
}
```

### Common HTTP Status Codes

| Status code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request or validation failure |
| 401 | Missing or invalid authentication |
| 404 | Requested