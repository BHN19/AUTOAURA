# AUTO AURA

Inventory availability management for automobile accessories. Next.js (App Router) + Prisma + Neon PostgreSQL.

## Setup

1. Copy `.env.example` to `.env.local` and fill in the values (never commit `.env.local`).
   - `DATABASE_URL`: pooled Neon connection (used at runtime).
   - `DIRECT_URL`: direct Neon connection (used by Prisma migrations).
   - `EXPECTED_NEON_ENDPOINT`: compute endpoint id of the target branch. The app refuses to start queries if `DATABASE_URL` points elsewhere.
   - `SESSION_SECRET`: random string, 32+ characters.
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD`: used by the seed to create the first admin.
2. `npm install`
3. `npm run db:migrate` applies migrations (`prisma migrate deploy`, never resets data).
4. `npm run db:seed` inserts the initial categories, Fog Light 2 Inch brands and IPH products (all counts 0). It is idempotent and never overwrites existing counts or admin passwords.
5. `npm run dev`

## Deploying to Vercel

Add the same environment variables in the Vercel project settings. `postinstall` and `build` run `prisma generate`.
Run `npm run db:migrate` against the database from your machine or CI.
