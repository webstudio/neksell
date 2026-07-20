# NekSell Marketplace

A full-stack multi-vendor marketplace platform where sellers can list products, buyers can browse and purchase, and admins can manage everything from a dashboard. Supports Stripe payments, affiliate programs, advertising, and multi-currency/multi-country operations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm --filter @workspace/marketgo run dev` — run the React frontend (port 24147, proxied at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run push-github` — back up the repo to github.com/webstudio/neksell (token from `GITHUB_TOKEN` secret, LFS hook skipped, force-mirrors on divergence); also runs automatically (non-fatal) after every task merge via `scripts/post-merge.sh`
- `pnpm --filter @workspace/scripts run backup-db` — pg_dump the database (custom format, `stripe` schema excluded) and upload to Object Storage under `.private/backups/db/`; keeps the 10 most recent. Add `-- --list` to list backups. Restore: `pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" <file>`. Dumps are never committed to git.
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7, Tailwind CSS v4, Wouter, TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (40+ tables)
- Payments: Stripe (via `stripe-replit-sync`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/marketgo/src/pages/` — all frontend pages (admin, seller, buyer, affiliate panels)
- `artifacts/marketgo/src/components/` — shared UI components
- `artifacts/api-server/src/routes/` — 25+ API route files
- `lib/db/src/schema/` — 30+ Drizzle schema files
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — generated React Query hooks (4400+ lines)
- `lib/api-zod/src/generated/` — generated Zod schemas
- `artifacts/api-server/public/uploads/` — product image uploads

## Architecture decisions

- Contract-first API: all endpoints defined in `lib/api-spec/openapi.yaml`, then codegen produces typed hooks and Zod validators
- The API server does an esbuild bundle on every `dev` start (not watch mode) — restart required after code changes
- Stripe schema (`stripe.*`) managed by `stripe-replit-sync` and auto-synced on server startup
- Countries table seeded on startup if empty (50 countries with currency/tax/shipping rates)
- SESSION_SECRET env var required for session management

## Product

- **Buyer panel**: Browse products by category, search, wishlist, cart, checkout (Stripe + PayPal), order tracking
- **Seller panel**: Product management (with bulk upload), order fulfillment, wallet payouts, promo codes, advertising campaigns, membership plans, support tickets
- **Admin panel**: Users, sellers, products, orders, categories, shipping zones/methods, tax rates, CMS pages, blog, site settings, finance overview, featured products, ad packages, promo codes
- **Affiliate panel**: Referral link management, earnings tracking, support
- **Public pages**: Home, product listings, product detail, seller storefronts, blog, about, contact, CMS pages

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `admin@marketgo.com`'s password was reset to a test value (`AdminPass123!`) during automated B2B testing on 2026-07-02 because the original password was unknown — the user should change it. See follow-up task for details.
- After modifying API server code, restart the `artifacts/api-server: API Server` workflow (esbuild rebuild happens automatically on dev start)
- After modifying `lib/api-spec/openapi.yaml`, run codegen: `pnpm --filter @workspace/api-spec run codegen`, then `pnpm run typecheck:libs`
- All uploaded backup archives (split zips + database backup) were deleted from `attached_assets/` on 2026-07-03 at the user's request to free ~3.2 GB — the live database and codebase are now the only source of truth

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- DB schema: `lib/db/src/schema/`
