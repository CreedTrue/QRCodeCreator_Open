# QR Code Creator

A web app for designing customizable QR codes: pick colors, dot styles, size, and error correction, preview live, export PNG, and optionally save designs to a personal dashboard. Saved codes are stored with automatic cleanup after 30 days (via a scheduled job on Vercel).

This repository is intended for anyone who wants to run the app locally or deploy their own instance.

## Features

- Live visual editor with instant preview
- High-quality PNG export
- Optional accounts: sign up, sign in, and manage a history of saved QR codes
- Automatic purge of old saved codes (cron; configurable secret)

## Tech stack

| Layer | Choice |
|--------|--------|
| **Framework** | [Next.js](https://nextjs.org) 16 (App Router) on React 19 |
| **Language** | TypeScript |
| **Styling** | [Tailwind CSS](https://tailwindcss.com) v4 (PostCSS pipeline) |
| **Database** | [PostgreSQL](https://www.postgresql.org) via [Neon](https://neon.tech) serverless driver |
| **ORM & migrations** | [Drizzle ORM](https://orm.drizzle.team) + Drizzle Kit |
| **Auth** | [Better Auth](https://www.better-auth.com) with email/password, Drizzle adapter, Next.js cookie helpers |
| **File storage** | [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) for persisted QR images |
| **QR rendering** | [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) for customizable QR appearance |
| **IDs** | [nanoid](https://github.com/ai/nanoid) for short unique identifiers |
| **Linting** | ESLint with `eslint-config-next` |

**Why these pieces:** Next.js provides server components, API routes, and a straightforward deploy story. Neon + Drizzle keep the data layer small and migration-friendly. Better Auth handles sessions and credentials stored in your Postgres schema. Vercel Blob stores generated images when users save codes to the dashboard.

## Main packages (from `package.json`)

**Runtime dependencies**

- `next`, `react`, `react-dom` — UI and routing
- `drizzle-orm` — type-safe SQL / schema
- `@neondatabase/serverless` — connect to Neon (or any Postgres URL you provide)
- `better-auth` — authentication
- `@vercel/blob` — upload and read QR images in Blob storage
- `qr-code-styling` — QR generation and styling in the browser
- `nanoid` — unique IDs for resources

**Development dependencies**

- `drizzle-kit` — `db:generate`, `db:migrate`, `db:push`, `db:studio`
- `@better-auth/cli` — optional Better Auth CLI tasks
- `tailwindcss`, `@tailwindcss/postcss` — styling
- `typescript`, `@types/*` — typing
- `eslint`, `eslint-config-next` — linting
- `dotenv` — loaded by Drizzle Kit for local env

## Prerequisites

- **Node.js** 20.x or newer (recommended; aligns with Next.js 16 and the toolchain)
- **npm** (this repo includes `package-lock.json`; you can also use `pnpm` or `yarn` if you prefer and generate your own lockfile)
- A **PostgreSQL** database (e.g. [Neon](https://neon.tech) free tier)
- A **Vercel Blob** store with a read-write token (for saving QR images to the dashboard)
- For **production** on Vercel: set environment variables in the project; optional `CRON_SECRET` for the purge endpoint used by `vercel.json`

## Clone and run locally

### 1. Clone the repository

```bash
git clone <your-fork-or-repo-url>
cd QRCodeCreator_Open
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment variables

Copy the example file and fill in values:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string (Neon pooled URL works) |
| `BETTER_AUTH_SECRET` | Long random secret; e.g. `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | App base URL with no trailing slash, e.g. `http://localhost:3000` |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob read-write token |
| `NEXT_PUBLIC_APP_URL` | Optional; public origin if it differs from `BETTER_AUTH_URL` |
| `CRON_SECRET` | Optional locally; on Vercel, protects `/api/cron/purge` when set |

On Vercel, `BETTER_AUTH_URL` can be omitted if you rely on `VERCEL_URL` for server-side URL resolution (see `src/lib/url.ts`).

### 4. Database schema

Apply the schema to your database (choose one):

- **Push schema (good for local dev):** `npm run db:push`
- **Or run migrations:** `npm run db:migrate` (uses files under `drizzle/`)

Optional: open Drizzle Studio with `npm run db:studio`.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Production build (optional check)

```bash
npm run build
npm run start
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Run production server (after `build`) |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate SQL migrations from schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push schema directly to the database |
| `npm run db:studio` | Drizzle Studio UI |

## Deploying

The app is a standard Next.js deployment. [Vercel](https://vercel.com) is a natural fit: connect the repo, set the same environment variables as in `.env.example`, and ensure `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BLOB_READ_WRITE_TOKEN` are set in production.

`vercel.json` defines a daily cron that calls `GET /api/cron/purge`. Set `CRON_SECRET` in your Vercel project environment; Vercel’s cron invocations include `Authorization: Bearer <CRON_SECRET>`, which matches what `src/app/api/cron/purge/route.ts` checks. Without `CRON_SECRET`, the purge endpoint returns 503.

## Project layout (high level)

- `src/app/` — App Router pages and API routes (`api/auth`, `api/qr`, `api/cron`, etc.)
- `src/components/` — UI components (editor, gallery, header)
- `src/db/` — Drizzle client and schema
- `drizzle/` — Generated SQL migrations

## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [Drizzle ORM documentation](https://orm.drizzle.team/docs/overview)
- [Better Auth documentation](https://www.better-auth.com/docs)
