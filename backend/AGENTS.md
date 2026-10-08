# AGENTS.md — Backend

Read [`/AGENTS.md`](../AGENTS.md) first for cross-cutting rules. This file covers backend-specific conventions.

## Stack
Node.js, Express 5, Mongoose (MongoDB), JWT auth via httpOnly cookies. Plain JavaScript (CommonJS `require`), no TypeScript.

## Where things go

| You're building | Put it in | Notes |
|---|---|---|
| A new collection | `src/models/<Name>.js` | Register it in `src/models/index.js` immediately — that's the single require point every controller pulls from |
| A new endpoint | `src/routes/<module>Routes.js` + `src/controllers/<module>Controller.js` | Mount the router in `src/routes/index.js`. Most modules already have a router file with the right middleware chain and `notImplemented()` placeholders — replace those, don't create a parallel route |
| Access control on a route | `src/middleware/auth.js` | `requireAuth` (User), `requireAdminAuth` (AdminUser), `requireRole(...)` (AdminUser role gate), `requireTier(...)` (User subscription gate) — compose these, don't write ad-hoc `if (req.user.role !== ...)` checks in a controller |
| Shared logic used by 2+ modules (e.g. payment gateway client) | `src/services/<name>/` | Doesn't exist yet — create it the first time two controllers would otherwise duplicate gateway/SDK setup |
| One-off baseline data (default theme, free plan) | `src/utils/seed.js` | Extend this rather than hand-inserting documents via a script that isn't checked in |

## The two-identity-collection boundary — do not weaken this

`User` and `AdminUser` are separate collections on purpose (see `models/User.js` and `models/AdminUser.js` comments). This means:

- A route is either mounted under `requireAuth` (User-authenticated) or `requireAdminAuth` (AdminUser-authenticated) — never both, never neither on a route that touches sensitive data.
- Never add fields or logic that let a `User` document gain admin privileges. There is no "promote to admin" endpoint and there should never be one — an `AdminUser` is only ever created directly by another `AdminUser` (`createdBy` field), never derived from a `User`.
- If a feature genuinely needs "this action was taken by either a User or an AdminUser" (e.g. `AuditLog.actor`, `SupportTicket` messages, `Transaction`), use the polymorphic `refPath` pattern already established in those two models — don't invent a third identity shape.

## Transactions — when you must use one

Any write where two or more documents have to succeed or fail together. Concretely, in this schema:

- Signup: User + Subscription + Profile (already implemented — copy this pattern, `controllers/authController.js::signup`)
- Payment webhook: Transaction status update + (Order.paymentStatus + Product.stock decrement) OR (Subscription activation)
- Theme approval: Theme.status update + AuditLog write (arguably not financially critical, but keep the audit trail honest — write it in the same transaction as the state change it's logging)

Pattern: `mongoose.startSession()` → `session.withTransaction(async () => { ... })`, passing `{ session }` to every `.create()`/`.save()` inside. Don't call two independent `.save()`s and hope nothing fails in between.

## Model reference

22 models across 8 modules, all in `src/models/`, all registered in `src/models/index.js`:

- **Identity & Access**: `User`, `AdminUser`, `OtpVerification`
- **Public Page & Theming**: `Profile`, `Theme`, `Link`, `SocialLink`, `ContentBlock`
- **Commerce**: `Product`, `Order`, `Transaction`, `Campaign`
- **Engagement**: `Lead`
- **Domains & Subscriptions**: `CustomDomain`, `Plan`, `Subscription`
- **Team Collaboration**: `TeamMember`
- **Analytics**: `AnalyticsEvent` (raw, 180-day TTL — write-cheap, append-only), `AnalyticsDailyStat` (the rollup — every dashboard reads *only* this, never raw events)
- **Platform Operations**: `SupportTicket`, `Notification`, `AuditLog` (2-year TTL)

Before adding a 23rd model, check this list — Theme/Link/Product/Order/Lead/Plan/Subscription all already exist with the field set the product spec implies.

## Reading `notImplemented()` stubs

`src/utils/notImplemented.js` returns HTTP 501 with a label describing what belongs there. Grep the routes folder for `notImplemented(` to find exactly what's left to build and where — this is more reliable than re-deriving it from `TEAM_PLAN.md`, which can drift as work lands.
