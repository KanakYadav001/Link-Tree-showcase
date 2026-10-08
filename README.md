# Linktree Platform

India + Global theme marketplace and no-code theme builder SaaS. Full product context lives in [`PROJECT_SPECIFICATION.md`](./PROJECT_SPECIFICATION.md).

**New to this repo?** Assigned a task and using an AI coding agent? Just tell it which team you're on and what you've been assigned, and point it at [`AGENTS.md`](./AGENTS.md) — it has everything it needs from there, including [`TEAM_PLAN.md`](./TEAM_PLAN.md) for who owns what.

## Repo layout

```
frontend/   React 19 + Vite + Tailwind v4 + shadcn-style components + Framer Motion
backend/    Node.js + Express 5 + MongoDB/Mongoose
```

## Getting started

**Frontend**
```bash
cd frontend
npm install        # already run once — rerun after pulling new deps
npm run dev         # http://localhost:5173
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env    # point MONGO_URI at your local/Atlas Mongo instance
npm run seed             # creates the default Theme + free Plan every signup depends on
npm run dev               # http://localhost:5000
```

Requires a running MongoDB instance (`mongod` locally, or a free Atlas cluster — put its URI in `.env`).

## Where things live (read this before building a page)

| You're building... | Start here |
| --- | --- |
| Any dashboard/admin/designer page | `frontend/src/components/ui/*` (Button, Card, Input, Dialog, Tabs, Badge, Avatar, Switch) |
| A form | `frontend/src/components/form/FormField.jsx` — wraps Label + control + error consistently |
| A status chip (order status, theme status, subscription tier...) | `frontend/src/components/shared/StatusBadge.jsx` |
| A new panel page | Add to the right `frontend/src/pages/<panel>/` folder, wire the route in `frontend/src/App.jsx`. Swap `PlaceholderPage` for real content. |
| Anything touching a Theme's visual settings (Designer Canvas, public page rendering) | `frontend/src/theme/` — `themeTokens.js` (the settings contract), `resolveTheme.js` (merge logic), `ThemeProvider.jsx` (apply as CSS vars). Wrap content in `<ProfileThemeProvider>`, render links with `<ProfileLinkButton>`. See `pages/designer/ThemeEditorPage.jsx` and `pages/public/PublicProfilePage.jsx` for the working pattern. |
| A new backend collection | `backend/src/models/` — 22 models already scaffolded, see table below. Register any new one in `backend/src/models/index.js`. |
| A new API route | `backend/src/routes/` + `backend/src/controllers/`. Mount in `backend/src/routes/index.js`. Use `requireAuth`/`requireAdminAuth`/`requireRole`/`requireTier` from `backend/src/middleware/auth.js` for access control. |

Most backend routes are currently stubbed with `notImplemented(...)` (returns HTTP 501) — the routing, middleware, and access-control pattern is real; the handler logic is what's left to build. `authRoutes` (signup/login/logout) and `publicRoutes` (`GET /api/public/profiles/:slug`) are fully implemented as the reference pattern.

## Backend data model

22 Mongoose collections across 8 modules — full reasoning in the schema architecture docs shared separately. Quick map:

- **Identity & Access**: `User`, `AdminUser` (kept as two separate collections on purpose — a public account can never be privilege-escalated into admin), `OtpVerification`
- **Public Page & Theming**: `Profile`, `Theme`, `Link`, `SocialLink`, `ContentBlock`
- **Commerce**: `Product`, `Order`, `Transaction`, `Campaign`
- **Engagement**: `Lead`
- **Domains & Subscriptions**: `CustomDomain`, `Plan`, `Subscription`
- **Team Collaboration**: `TeamMember`
- **Analytics**: `AnalyticsEvent` (raw, 180-day TTL), `AnalyticsDailyStat` (the rollup — dashboards read only this)
- **Platform Operations**: `SupportTicket`, `Notification`, `AuditLog` (2-year TTL)

Everything a public visitor sees hangs off `Profile`, not `User` directly — `User` exists one layer above purely for auth/billing.

## Conventions

- App chrome (dashboard/admin/designer UI) uses Tailwind design tokens in `frontend/src/index.css` (`--background`, `--primary`, etc. — standard shadcn convention, `npx shadcn add <component>` works against this setup).
- A **creator's public page** styling is a separate, runtime-resolved token system (`--profile-*` vars) driven by `Theme.settings` + `Profile.themeOverrides` — never hardcode public-page colors/fonts in a component.
- Path alias `@` → `frontend/src` is configured in both `vite.config.js` and `jsconfig.json`.
- Multi-document writes that must succeed or fail together (e.g. signup's User + Subscription + Profile) use a Mongoose transaction — see `backend/src/controllers/authController.js` for the pattern.
