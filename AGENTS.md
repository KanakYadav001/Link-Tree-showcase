# AGENTS.md - Link Tree Platform

Read this file before writing any code in this repo. It's written for both AI coding agents and the humans directing them.

## Protocol: how a dev should start a session with you

A developer will typically open with something like: *"I'm on Team 2, I've been assigned the Products page — read AGENTS.md and help me build it."* That's the whole brief you should need. When that happens:

1. Open [`TEAM_PLAN.md`](./TEAM_PLAN.md) and find their team's row for the named page/module. It tells you what already exists, what's left, and any cross-team dependency to respect (don't silently build into another team's territory — flag it and coordinate instead).
2. If the task is frontend, also read [`frontend/AGENTS.md`](./frontend/AGENTS.md). If backend, read [`backend/AGENTS.md`](./backend/AGENTS.md). If the task spans both (it usually does — a page needs a real endpoint), read both.
3. Read the actual files you're about to touch or extend — most pages/routes already exist as either a working reference implementation or a `PlaceholderPage`/`notImplemented()` stub. Extend what's there; don't rewrite the routing, layout, or model structure from scratch.
4. If something in `TEAM_PLAN.md` looks stale (a page marked "left to build" is actually done, or vice versa), say so and keep going — don't silently trust a doc over what the code actually shows.

You don't need the dev to explain the product, the schema, or the conventions — that's what the rest of this file and the sub-`AGENTS.md` files are for.

## Team policies you must follow regardless of who's asking

- **Never push directly to `main`.** Only team leads (currently 55Pranjal, aarush3011) do that, and only after reviewing a PR. If you're helping a dev commit their work, commit to a feature branch and tell them to open a PR — don't push the branch to `main` yourself, and don't offer to as a shortcut even if asked, without flagging that it breaks this rule. Full reasoning in `TEAM_PLAN.md` → Team Policies.
- **Frontend is static-only right now.** Don't wire real `fetch`/API calls to the backend for any page — build against mock data. This applies even if a real backend endpoint already exists for that page; the integration phase hasn't started yet.
- **Don't add new frontend shared components unprompted.** If a task needs something not already in `components/ui`/`components/shared`/`components/form`, tell the dev to check with their team lead rather than adding it straight to the shared library.

## What this project is

A link-in-bio SaaS (India + global) differentiated by a No-Code Theme Builder marketplace: external designers build visual themes, Super Admin moderates and publishes them, creators/businesses apply them to their public page. Layered on top: storefronts, a lead inbox, tiered subscriptions, analytics. Full product context: [`PROJECT_SPECIFICATION.md`](./PROJECT_SPECIFICATION.md).

## Repo layout

```
frontend/   React 19 + Vite + Tailwind v4 + shadcn-style components + Framer Motion
backend/    Node.js + Express 5 + MongoDB/Mongoose
```

Setup steps and a "where things live" table are in [`README.md`](./README.md). Team ownership and task breakdown are in [`TEAM_PLAN.md`](./TEAM_PLAN.md).

## Architectural principles that apply everywhere

These came out of the schema design and hold across both frontend and backend. Violating one of these in a PR is a correctness bug, not a style nit.

1. **Two identity collections, one hard boundary.** `User` (public: creators/businesses) and `AdminUser` (internal Link Tree staff) are separate collections with separate auth middleware (`requireAuth` vs `requireAdminAuth`) and separate JWT `kind` claims. Never add a `role: 'admin'` escape hatch to `User` — that's exactly the privilege-escalation bug this split prevents. See `backend/AGENTS.md`.
2. **Embed only when a child has no independent identity or query pattern.** `ctaButtons`/`seo` on `Profile`, `items` on `Order`, `messages` on `SupportTicket` — nobody queries these across documents. Everything else (`Link`, `Product`, `AnalyticsEvent`, ...) is its own collection with a `ref`.
3. **Denormalize only for a documented reason.** Either (a) it's a read cache of a source of truth elsewhere (`Profile.stats` ← `AnalyticsDailyStat`, `User.subscription.tier` ← `Subscription`), or (b) it's a point-in-time snapshot that must never change (`Order.items.priceSnapshot` vs live `Product.price`). If you're duplicating a field for any other reason, don't.
4. **Multi-document writes that must succeed or fail together use one Mongoose transaction.** Payment capture + subscription activation, order-paid + stock decrement, or (already built) signup's User+Subscription+Profile creation. See `backend/src/controllers/authController.js` for the pattern. Never two independent `.save()` calls for something that has to be atomic.
5. **Closed enums over booleans/free text when the state set is known and finite.** `status: ['draft','published','unpublished']`, not `isPublished: Boolean` plus a separate flag for something else later.
6. **A creator's public page styling is never hardcoded.** It's resolved at runtime from `Theme.settings` + `Profile.themeOverrides` via the theme engine (`frontend/src/theme/`). See `frontend/AGENTS.md` for the exact contract before touching anything under `pages/public/` or `pages/designer/`.

## Before you add a new pattern

- New UI primitive (frontend)? Check `frontend/src/components/ui/` first — it's shadcn-style and probably already has what you need, or `npx shadcn add <component>` fits the existing setup.
- New backend collection? Check `backend/src/models/index.js` for the full list of 22 already-scaffolded models before assuming one doesn't exist.
- New API route? Check `backend/src/routes/index.js` — most modules already have a stubbed router with the right middleware chain (`requireAuth`, `requireTier`, etc.) wired in; you're likely replacing a `notImplemented()` call, not creating a route from scratch.
- Unsure if something's a cache or a source of truth? Grep the model file — every denormalized field in this codebase has a comment saying where its real data lives.
