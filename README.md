# petLoversFinders (PLF)

A South African dog rehoming platform that keeps the process safe, transparent, and centrally managed through PLF.

## Overview

petLoversFinders is built around a trusted middleman model:
- **Rehomers** list dogs for adoption and set custom adoption fees
- **PLF Admins** review listings, approve applications, verify vet clearance documents, and release escrow after handover
- **Adopters** browse verified listings, apply through PLF, and pay adoption fees into PayFast-ready escrow
- **No direct contact** between rehomers and adopters — all communication is routed through PLF

## Tech stack

- Next.js 16 (App Router) & React 19
- TypeScript
- Tailwind CSS v4
- PostgreSQL & Drizzle ORM (`src/db/schema.ts`)
- PayFast-ready escrow signing & ITN webhook (`src/lib/payments.ts`, `src/app/api/payments/`)

## Repository structure

```text
src/
  app/
    admin/        # Admin dashboard and application review
    adopter/      # Adopter dashboard and application tracking
    api/          # Health, dogs, donations, and payment endpoints
    checkout/     # Escrow checkout flow
    dogs/         # Public dog catalogue, details, and application form
    donate/       # Community fund & vet voucher donations
    login/        # Role-based demo sign-in
    rehomer/      # Rehomer listings and new listing creation
  components/     # Shared UI components, forms, and timelines
  db/             # Drizzle schema and PostgreSQL pool
  lib/            # Server actions, queries, formatting, payments, session
scripts/
  seed.mjs        # Database seed script
drizzle.config.json
```

## Local setup

1. Copy `.env.example` to `.env.local` and configure `DATABASE_URL` (defaults to `postgresql://postgres:postgres@127.0.0.1:5432/app_db`):

   ```bash
   cp .env.example .env.local
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Ensure PostgreSQL is running and push the Drizzle schema, then seed sample data:

   ```bash
   npx drizzle-kit push
   node scripts/seed.mjs
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
