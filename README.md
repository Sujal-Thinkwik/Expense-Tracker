# Expense Tracker

A personal finance app for recording income and expenses, setting monthly budgets per category, and seeing where the money goes on a dashboard.

- **client/**: Next.js 16 (App Router, static export), React 19, Mantine, Redux Toolkit + RTK Query
- **server/**: Express 5 + TypeScript, TypeORM on PostgreSQL, JWT auth, Zod validation, Swagger docs

## Features

- Sign up, sign in, forgot / reset password, and optional two-factor sign-in with a code sent by email
- Transactions (credit / debit) with category, payment method, date and note, plus a running balance
- Categories with a colour and type; every new account gets a set of default categories
- Monthly budgets per category, with spent / remaining and progress colours
- Dashboard: totals, change vs last month, income vs expense chart, spending by category, recent expenses
- Profile, password and security settings (2FA, sign out other devices)

## Requirements

- Node.js 22 or newer
- PostgreSQL 13 or newer (the schema uses `gen_random_uuid()`)

## Getting started

### 1. Database

Create a database, then run the two SQL files. Both are safe to run more than once.

```bash
createdb expense_tracker
psql -d expense_tracker -f server/database/schema.sql
psql -d expense_tracker -f server/database/default-categories.sql
```

TypeORM runs with `synchronize: false`. These SQL files own the schema, so change them, not the entities, to change a table.

### 2. Server

```bash
cd server
npm install
```

The server reads two env files: `.env`, which only picks the environment, and then `.env.<ENV>` with the real settings.

```bash
echo "ENV=development" > .env
cp .env.example .env.development   # then fill it in
npm run dev
```

The API runs at `http://localhost:5000/api/v1`, with interactive docs at `http://localhost:5000/api-docs`.

### 3. Client

```bash
cd client
npm install
cp .env.example .env               # then fill it in
npm run dev
```

The app opens at `http://localhost:8000`.

## Environment variables

### Server (`server/.env.development`, `server/.env.production`)

| Variable | Required | Description |
|---|---|---|
| `ENV` | yes, in `.env` | `development` or `production`; selects which `.env.<ENV>` file is loaded |
| `PORT` | | API port (default `5000`) |
| `DATABASE_URL` | | Full Postgres URL; when set, the `DB_*` values are ignored |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | | Postgres connection (defaults: `localhost`, `5432`, `postgres`, `postgres`, `expense_tracker`) |
| `DB_SSL` | | `true` to connect over SSL (hosted databases) |
| `DB_LOGGING` | | `true` to print every SQL query |
| `JWT_ACCESS_SECRET` | yes | Secret for access tokens |
| `JWT_REFRESH_SECRET` | yes | Secret for refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | | Access token lifetime **in seconds** (default `900`) |
| `JWT_REFRESH_EXPIRES_IN` | | Refresh token lifetime in seconds (default `604800`, 7 days) |
| `OTP_EXPIRES_IN` | | Two-factor code lifetime in seconds (default `300`) |
| `OTP_SECRET` | | Key for hashing codes (defaults to `JWT_ACCESS_SECRET`) |
| `PASSWORD_RESET_SECRET` | | Secret for password reset links |
| `CLIENT_URL` | | Frontend address used in email links (default `http://localhost:8000`) |
| `BASE_URL`, `URL_VERSION` | | Used for the startup log and API prefix (defaults `http://localhost:<PORT>`, `v1`) |
| `MAIL_PROVIDER` | | `sendgrid` or `smtp`. Without any mail settings, emails are printed to the server log |
| `SENDGRID_API_KEY`, `MAIL_FROM` | | SendGrid sending (`MAIL_FROM` must be a verified sender) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` | | SMTP sending, e.g. Gmail with an app password |

### Client (`client/.env`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Server API base, e.g. `http://localhost:5000/api/v1` |
| `PERSIST_KEY` | Key used to encrypt the saved login in localStorage |

## Scripts

| Where | Command | What it does |
|---|---|---|
| server | `npm run dev` | Start the API with reload on change |
| server | `npm run build` | Compile to `dist/` (TypeScript + path aliases) |
| server | `npm start` | Run the compiled API |
| client | `npm run dev` | Start the app on port 8000 |
| client | `npm run build` | Static export to `client/out/` |
| client | `npm run lint` | Run ESLint |

## API

All routes are under `/api/v1`. Everything except `/auth` needs an `Authorization: Bearer <access token>` header. The full list with request and response shapes is in Swagger at `/api-docs` (JSON at `/api-docs.json`).

| Area | Routes |
|---|---|
| `/auth` | `signup`, `signin`, `verify-otp`, `resend-otp`, `refresh`, `logout`, `forgot-password`, `reset-password` |
| `/users/me` | profile, `password`, `create-password`, `sign-out-others`, `two-factor` |
| `/categories` | list, create, update, delete |
| `/transactions` | list, `summary`, create, update, delete |
| `/budgets` | list for a month, create, update, delete |
| `/dashboard` | yearly overview |

Health checks: `GET /health` (API) and `GET /db-health` (database).

## Project structure

```
client/
├── app/                 Routes only: (auth)/ and (main)/ route groups, error, not-found, loading
├── components/<module>/ Feature UI. The main <Module>Page.tsx sits at the root, parts in
│                        form/, list/, summary/, shared/ …
├── common/              Shared UI (AppModal, AppTable, PageHeading, ErrorState …)
├── config/              App config such as sidebar links
├── services/            RTK Query API calls, one file per resource
├── store/               Redux store and slices (auth, config)
├── providers/           Redux and modal providers
├── theme/               Mantine theme
└── types/               Shared data types (index.ts)

server/
├── database/            schema.sql, default-categories.sql
└── src/
    ├── config/          env loading, TypeORM data source
    ├── routes/          Express routers
    ├── controllers/     Request handlers, grouped by area
    ├── services/        Database and business logic
    ├── modals/          TypeORM entities
    ├── validators/      Zod schemas
    ├── middleware/      Auth middleware
    ├── templates/mail/  Email templates
    ├── docs/            OpenAPI spec
    ├── utils/           JWT, responses, helpers
    └── types/           Shared types (index.ts)
```
