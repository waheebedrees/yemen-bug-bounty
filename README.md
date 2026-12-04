# Yemen Bug Bounty Platform

A full-stack, bilingual bug bounty platform for managing security vulnerability reports, bounty programs, triage workflows, rewards, and compliance operations in Yemen.

> **Status:** The repository contains an active frontend and backend implementation, while some Yemen-specific integrations and compliance workflows may still be under development.

## Overview

Yemen Bug Bounty brings institutions and security researchers together in a structured vulnerability disclosure platform. The project includes:

- Vulnerability report submission and review workflows
- Bounty programs and reward management
- Institution and researcher management
- Arabic and English content support
- Audit, security, notification, and analytics capabilities
- Yemen-focused verification and compliance features
- PostgreSQL and Redis-backed services

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, Radix UI |
| Backend | NestJS, TypeScript, TypeORM |
| Database | PostgreSQL 15 |
| Cache/Queues | Redis 7 |
| Authentication | JWT-based authentication and MFA support |
| Containers | Docker and Docker Compose |
| Package managers | pnpm |

**Repository language composition:**

- TypeScript — 86.4%
- PL/pgSQL — 13.2%
- Other — 0.4%

## Architecture

```text
yemen-bug-bounty/
├── frontend/       # Next.js web application
├── backend/        # NestJS API and application services
├── docker-compose.yml
├── LICENSE
└── README.md
```

### Frontend

The frontend is a Next.js App Router application built with React, TypeScript, Tailwind CSS, Radix UI, TanStack Query, and React Hook Form.

```bash
cd frontend
pnpm install
pnpm dev
```

The application is available at `http://localhost:3000` by default.

### Backend

The backend is organized as a NestJS application with modules for authentication, users, institutions, programs, vulnerability reports, bounties, compliance, security, notifications, analytics, and emergency operations.

```bash
cd backend
pnpm install
pnpm start:dev
```

The API is available at `http://localhost:3001` by default.

## Quick Start with Docker

Docker Compose starts the frontend, backend, PostgreSQL, and Redis services.

```bash
docker compose up --build
```

Then open:

- Frontend: <http://localhost:3000>
- Backend: <http://localhost:3001>
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

The Docker configuration uses development values for the database and JWT secret. Change all credentials before deploying outside a local environment.

## Manual Setup

### Prerequisites

- Node.js 20 or later
- pnpm
- PostgreSQL 15
- Redis 7
- Docker and Docker Compose (optional)

### 1. Start PostgreSQL and Redis

You can use Docker Compose for the infrastructure:

```bash
docker compose up yemen_db redis
```

The default local database settings are:

```text
Host: yemen_db inside Docker / localhost outside Docker
Port: 5432
Database: yemen_database
User: postgres
Password: postgres
```

### 2. Configure the backend

Create the backend environment file and provide the required values:

```bash
cd backend
cp .env.example .env
```

A typical local configuration includes:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=yemen_database
JWT_SECRET=replace-with-a-long-random-secret
REDIS_HOST=localhost
REDIS_PORT=6379
```

Adjust names if the implementation uses a different environment configuration.

### 3. Install dependencies

```bash
cd backend
pnpm install

cd ../frontend
pnpm install
```

### 4. Run database initialization

Use the scripts supplied by the backend where applicable:

```bash
cd backend
pnpm db:create
pnpm db:runsql
pnpm seed:roles
```

Available database and seed commands can be found in `backend/package.json`.

### 5. Start development servers

Run the backend in one terminal:

```bash
cd backend
pnpm start:dev
```

Run the frontend in another terminal:

```bash
cd frontend
pnpm dev
```

## Core Features

- **Authentication:** registration, login, sessions, refresh tokens, verification, and MFA
- **Researcher profiles:** user statistics, reports, bounties, and verification status
- **Institutions:** organizations, members, roles, access controls, and compliance records
- **Bounty programs:** scopes, visibility, lifecycle, publishing, and access control
- **Vulnerability reports:** submissions, comments, attachments, triage, duplicates, and timelines
- **Rewards:** bounty approval, payment tracking, tax information, and payment workflows
- **Compliance:** audit records, retention policies, legal-framework checks, and Yemen-specific reporting
- **Security:** security events, anomaly rules, threat-intelligence records, and dashboards
- **Notifications:** in-platform notifications, templates, and Yemen SMS integration points
- **Analytics:** platform, institution, researcher, and Yemen governorate reporting
- **Emergency operations:** protocols, activation, deactivation, and emergency access logs

## Project Structure

```text
backend/src/
├── common/       # Constants, guards, filters, middleware, pipes, and utilities
├── config/       # Application configuration
├── database/     # Migrations, seeds, and database setup
├── shared/       # Database, cache, queues, storage, audit, and notification services
├── modules/      # Domain modules and API features
├── docs/         # API and compliance documentation
├── scripts/      # Deployment and database scripts
└── test/         # Unit and end-to-end tests
```

## Available Scripts

### Frontend

| Command | Description |
| --- | --- |
| `pnpm dev` | Run the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

### Backend

| Command | Description |
| --- | --- |
| `pnpm build` | Compile the NestJS application |
| `pnpm start` | Start the application |
| `pnpm start:dev` | Start with file watching |
| `pnpm start:prod` | Run the compiled application |
| `pnpm test` | Run unit tests |
| `pnpm test:e2e` | Run end-to-end tests |
| `pnpm test:cov` | Generate coverage information |
| `pnpm lint` | Lint and format TypeScript files |

## Security

Please do not submit sensitive credentials or private vulnerability details through public channels.

- Use a strong, unique `JWT_SECRET` in every non-local environment.
- Do not commit `.env` files or API secrets.
- Replace development database credentials before deployment.
- Restrict database, Redis, storage, and external-service access through firewall rules and secrets management.
- Review audit logging and data-retention behavior before processing personal or regulated information.

For responsible disclosure of a security issue in this project, contact the repository owner privately.

## License

This project is proprietary. Copyright © 2026 Waheeb Edrees. All Rights Reserved.

No permission is granted to use, copy, modify, merge, publish, distribute, sublicense, or sell copies of this software without prior written permission from the copyright holder.

See [LICENSE](LICENSE) for the complete terms.