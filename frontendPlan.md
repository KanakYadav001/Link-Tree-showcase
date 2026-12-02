# Linktree Frontend Plan

**Date:** 2026-10-01
**Last reviewed:** 2026-10-05
**Scope:** Current frontend implementation, page status, and remaining work.
**Source of truth:** `frontend/src/App.jsx`, `frontend/src/pages/`, `frontend/AGENTS.md`, and `backendPlan.MD`.

---

## Executive Summary & Progress Tracking

The frontend is built with **React 19, Vite, React Router 7, Tailwind CSS 4, shadcn-style primitives, Lucide icons, and Framer Motion**. The current implementation is mostly mock-first, but auth, profile/link helpers, and checkout contain live API paths that must either be explicitly enabled or moved behind the integration boundary.

### Review Findings (2026-10-05)

- The route tree contains **33 leaf screens**: 24 implemented mock/workflow screens and 9 screens that still render `PlaceholderPage`.
- The previous status table was stale: Products, Orders, QR, Settings, My Themes, Submissions, Assets, and Versions are implemented mock workflows; the nine Super Admin screens remain scaffolded.
- The 9 placeholders are the Super Admin screens.
- `frontend/src/pages/auth/authApi.js`, `frontend/src/pages/dashboard/profileApi.js`, and `frontend/src/pages/dashboard/linkApi.js` issue real `fetch` requests. Checkout also calls order and payment-verification endpoints and loads Razorpay. This conflicts with the static-only rule in `frontend/AGENTS.md` and needs an explicit configuration boundary before further mock-first work.
- `npm run lint` exits successfully with six existing warnings: unused `Navigate`, unused Settings icons, and Fast Refresh export warnings in `ThemeProvider`, `badge`, and `button`. `npm run build` passes but reports a 677 kB minified JavaScript chunk.
- Dashboard navigation does not expose Orders, Campaigns, QR, Sections, or Themes even though those routes exist; route access currently depends on direct URLs.

### Status Overview

- **Routed screens:** 33 leaf screens across 37 React Router `<Route>` elements, including home, auth, checkout, creator, designer, admin, and public profile flows.
- **Implemented screens:** 24 leaf routes render page-specific UI, including the auth flow, checkout, creator dashboard workflows, designer theme workflows, public profile, and home page.
- **Partial reference screens:** `ProfileEditorPage`, `ThemeEditorPage`, and `PublicProfilePage` establish the strongest reusable patterns but still need production hardening and integration work.
- **Scaffolded screens:** 9 routed pages still render `PlaceholderPage`: all 9 admin pages.
- **Social links status:** `dashboard/SocialLinksPage.jsx` is implemented and registered at `/dashboard/socials`.
- **Shared foundation:** App shells, route structure, form wrapper, UI primitives, profile theme provider, theme token contract, and themed profile link button exist.

### Status Labels

- **Implemented:** Main workflow is usable with local or hard-coded data, but may still need API/auth integration and hardening.
- **Partial:** A working example exists, but important product requirements are missing.
- **Scaffolded:** Route and page description exist, but the feature UI is not built.

---

## Current State (Completed Work)

### 1. Frontend Foundation & Routing

- [x] React 19 + Vite application with Tailwind CSS 4 and shadcn-style UI primitives.
- [x] React Router route tree for auth, checkout, dashboard, designer, admin, and public profile pages.
- [x] Shared `AppShell` used by creator, designer, and admin layouts.
- [x] `FormField`, `Button`, `Input`, `Textarea`, `Card`, `Dialog`, `Badge`, `Tabs`, `Switch`, `Avatar`, and `Label` primitives available.
- [x] Mock user shell wiring exists while real auth context is pending.
- [ ] Route guards and separate creator/admin auth sessions.

### 2. Authentication Pages

- [x] `/login` — Email/password form, Google OAuth redirect, password visibility toggle, loading state, error state, and navigation to the dashboard.
- [x] `/signup` — Full name, username, email, password, Google signup, loading state, error state, and navigation to the dashboard.
- [x] `/forgot-password` — Three-step email recovery flow with OTP verification, password reset, validation, resend timer, and static API-ready form shapes.
- [x] `/admin/login` — Dedicated AdminUser login, separate admin session cookie, unauthorized/locked/loading states, and admin logout.
- [ ] Real auth context, token/session handling, validation, and protected routes.

### 3. Creator Dashboard Pages

- [x] `/dashboard/leads` — Mock lead metrics, search, status filter, lead cards, status badges, and detail dialog.
- [x] `/dashboard/analytics` — Mock analytics for Today, 7 Days, 30 Days, and 90 Days; overview metrics; SVG trend chart; traffic sources; device breakdown; top links; activity; and performance summary.
- [x] `/dashboard` — Controlled profile editor with validation, save feedback, media/contact fields, CTA management, and sticky live preview.
- [x] `/dashboard/links` — Mock link repository with controlled CRUD UI, ordering, visibility, and click metrics.
- [x] `/dashboard/products` — Mock product catalog CRUD workflow.
- [x] `/dashboard/orders` — Mock order list, detail, fulfillment, and invoice actions.
- [ ] `/dashboard/campaigns` — Placeholder only.
- [x] `/dashboard/qr` — Local QR generation, styling, download, and print workflow.
- [x] `/dashboard/sections` — Mock content block builder with palette, type-specific editing, previews, visibility, duplication, deletion, and ordering controls.
- [x] `/dashboard/socials` — Controlled social links editor with platform selection, visibility, highlighting, and ordering.
- [x] `/dashboard/settings` — Mock account, password, subscription, and custom-domain workflow.
- [ ] `/dashboard/themes` — Placeholder only.

### 4. Designer Pages

- [x] `/designer/new` — Theme metadata, asset uploads, background/style/layout controls, responsive device preview, draft save feedback, and submit-for-approval feedback are implemented with mock state.
- [x] `/designer` — Theme metrics, responsive theme grid, status badges, theme actions, and rejection feedback are implemented with mock data.
- [x] `/designer/submissions` — Submission history table, status filters, moderation feedback drawer, reviewer metadata, and rejected-theme resubmission actions are implemented with mock data.
- [x] `/designer/assets` — Asset category tabs, validated uploads, previews, rename/delete/reuse actions, and responsive background variants are implemented with mock data.
- [x] `/designer/versions` — Semantic version history, settings diffs, rollback drafts, changelogs, and resubmission flow are implemented with mock data.

### 5. Super Admin Pages

- [ ] `/admin` — Placeholder only.
- [ ] `/admin/themes` — Placeholder only.
- [ ] `/admin/plans` — Placeholder only.
- [ ] `/admin/support` — Placeholder only.
- [ ] `/admin/audit-logs` — Placeholder only.
- [ ] `/admin/designers` — Placeholder only.
- [ ] `/admin/revenue` — Placeholder only.
- [ ] `/admin/features` — Placeholder only.
- [ ] `/admin/marketplace` — Placeholder only; this route is an additional marketplace management screen not listed in the earlier plan.

### 6. Public Profile & Checkout

- [~] `/:slug` — Mock profile, avatar fallback, bio, profile theme provider, themed links, social links, sections, products, CTA buttons, lead form, and non-blocking click tracking render; API integration and production hardening remain.
- [~] `/checkout` — Checkout form, order creation request, Razorpay modal setup, payment failure handling, webhook verification request, success state, and reset state exist; it is currently live-API only.
- [ ] Checkout needs product/profile query loading, stronger validation, a local mock mode, an explicit live-payment configuration switch, and production payment error handling.

---

## Page-by-Page Remaining Work

### Auth & Identity

#### `/forgot-password` - `frontend/src/pages/auth/ForgotPasswordPage.jsx`

- [x] Build three states: request OTP, verify six-digit OTP, and set new password.
- [x] Add resend timer, field validation, error/success alerts, and return-to-login navigation.
- [x] Match the existing auth visual language used by login and signup.
- [x] Prepare the form shape for `POST /api/auth/password/forgot` and `POST /api/auth/password/reset`.

#### `/admin/login` - `frontend/src/pages/auth/AdminLoginPage.jsx`

- [x] Build dedicated AdminUser email/password login form.
- [ ] Add MPIN or second security checkpoint when the backend contract is finalized.
- [x] Keep admin session state separate from creator `User` state.
- [x] Add unauthorized, locked-session, loading, and logout states.

### Creator Dashboard

#### `/dashboard` - `frontend/src/pages/dashboard/ProfileEditorPage.jsx`

- [x] Add controlled form state, dirty-state handling, validation, and save feedback.
- [x] Add avatar, cover image, contact details, website, location, and WhatsApp fields.
- [x] Add persisted horizontal and vertical crop-position controls for profile and cover images.
- [x] Add up to four configurable CTA buttons with enable/disable and destination controls.
- [x] Add sticky live preview using the same public profile theme engine.
- [x] Map the form to `Profile` fields and connect loading/saving to `GET/PATCH /api/profile`.

#### `/dashboard/links` - `frontend/src/pages/dashboard/LinksPage.jsx`

- [x] Replace placeholder with mock link repository and controlled list state.
- [x] Add create/edit dialog for title, URL, type, thumbnail, description, and schedule.
- [x] Add reorder controls, pin, feature, hide/show, delete, and click-count display.
- [x] Add empty, loading, validation, and unsaved-change states.
- [x] Match `Link` fields and connect loading, CRUD, and reorder persistence to the link endpoints.

#### `/dashboard/socials` - `frontend/src/pages/dashboard/SocialLinksPage.jsx` and `frontend/src/App.jsx`

- [x] Implement the empty page file and register it instead of the inline placeholder.
- [x] Add supported platform selector, URL validation, reorder controls, visibility, and highlight toggle.
- [x] Add Instagram, Facebook, YouTube, LinkedIn, X, Pinterest, Telegram, WhatsApp, email, Spotify, and GitHub options.
- [x] Match `SocialLink` fields and prepare payloads for later CRUD plus bulk reorder endpoint integration.

#### `/dashboard/sections` - `frontend/src/pages/dashboard/SectionsPage.jsx`

- [x] Build content block palette for About, Featured Link, Social Ribbon, Products, Lead Form, Gallery, Video, Testimonials, FAQ, and Booking.
- [x] Add add/edit dialogs, visibility toggle, duplicate, delete, and reorder controls.
- [x] Render a preview of each block using mock data.
- [x] Match `ContentBlock` data; connect to block CRUD and reorder endpoints during the integration phase.

#### `/dashboard/products` - `frontend/src/pages/dashboard/ProductsPage.jsx`

- [x] Build product table/grid with physical, digital, and service filters.
- [x] Add create/edit dialog for title, SKU, description, prices, currency, tags, images, type, stock, and action type.
- [x] Add active/archive controls, stock states, sale pricing, and image preview.
- [x] Add persisted horizontal and vertical crop-position controls and apply them to product image previews.
- [x] Add premium-tier upgrade state for users without access.
- [x] Match `Product` data and later connect to product CRUD and image upload endpoints.

#### `/dashboard/orders` - `frontend/src/pages/dashboard/OrdersPage.jsx`

- [x] Build status tabs for all, new, processing, shipped, delivered, and cancelled orders.
- [x] Add order table, detail drawer, buyer/contact information, delivery address, transaction data, and line items.
- [x] Add fulfillment status update and invoice download/print action.
- [x] Match `Order` and `Transaction` fields and later connect to order list/detail/status endpoints.

#### `/dashboard/leads` - `frontend/src/pages/dashboard/LeadsPage.jsx`

- [x] Replace hard-coded leads with a delayed local mock repository matching the `Lead` response shape.
- [x] Use the UI statuses `new`, `contacted`, `converted`, and `archived` instead of `Closed`.
- [x] Add source filtering, phone-capable search, optimistic status updates, internal notes history, and CSV export.
- [x] Add loading, empty, retryable error, and optimistic-update states.

> Integration note: `backend/src/models/Lead.js` currently declares `closed`, while this frontend workflow uses the requested `archived` status. Align the backend enum and API contract before replacing the mock repository.

#### `/dashboard/campaigns` - `frontend/src/pages/dashboard/CampaignsPage.jsx`

- [x] Build mock campaign library with active/paused status, search, filtering, and date scheduling.
- [x] Add announcement bar, promotional banner, coupon, and countdown campaign forms.
- [x] Add populated Diwali Sale and Festive Gold presets.
- [x] Match `Campaign` fields and keep create, edit, duplicate, and delete payloads ready for later CRUD endpoint integration.

#### `/dashboard/analytics` - `frontend/src/pages/dashboard/AnalyticsPage.jsx`

- [x] Move mock datasets into a reusable mock module and remove duplicated chart data.
- [x] Add date labels, chart tooltips, conversion/product metrics, and accessible chart descriptions.
- [x] Add loading, no-data, error, and API-ready response mapping states.
- [x] Match the future analytics overview and daily rollup endpoints.

#### `/dashboard/qr` - `frontend/src/pages/dashboard/QrCodePage.jsx`

- [x] Build QR preview from the public profile URL.
- [x] Add foreground/background colors, dot style, logo embedding, and size controls.
- [x] Add PNG, SVG, and print-flyer actions with disabled/loading states.
- [x] Match the QR response from `GET /api/profile/qr` and `POST /api/profile/qr`

#### `/dashboard/themes` - `frontend/src/pages/dashboard/ThemesBrowserPage.jsx`

- [x] Build India and Global marketplace tabs with category, tier, and search filters.
- [x] Add theme cards, preview dialog, shared theme settings preview, and local apply action.
- [x] Add free/premium entitlement states and current-theme indication.
- [x] Reuse `ProfileThemeProvider` and match the published `Theme` response shape; keep API persistence deferred to the integration phase.

#### `/dashboard/settings` - `frontend/src/pages/dashboard/SettingsPage.jsx`

- [x] Build account, password, subscription, and custom-domain tabs.
- [x] Add plan comparison and local upgrade state without wiring payment until authorized.
- [x] Add domain connection form, DNS CNAME/TXT instructions, verify action, and status badges.
- [x] Match future `Subscription` and `CustomDomain` response fields; keep API persistence deferred to the integration phase.

### Public Experience & Checkout

#### `/:slug` - `frontend/src/pages/public/PublicProfilePage.jsx`

- [x] Replace mock constants with a mock repository matching the public profile response.
- [x] Add cover banner, verified badge, location, CTA buttons, social bar, pinned links, and scheduled-link filtering.
- [x] Add content block renderer, product grid, lead form, gallery, video, testimonials, FAQ, and booking blocks.
- [x] Add non-blocking mock click tracking and preserve the shared theme engine contract.
- [x] Do not hardcode profile styling outside `ProfileThemeProvider`.

#### `/checkout` - `frontend/src/pages/checkout/checkOut.jsx`

- [ ] Read product/profile context from route query parameters and show an order summary with price snapshots.
- [ ] Add physical-product shipping rules, tax/discount breakdown, buyer validation, and notes.
- [ ] Add a local mock payment mode for the current static-only phase.
- [ ] Keep real Razorpay calls behind an explicit environment/configuration switch.
- [ ] Add receipt/order ID display and invoice download state after successful verification.

### Designer Panel

#### `/designer` - `frontend/src/pages/designer/MyThemesPage.jsx`

- [x] Build theme metrics and a responsive theme grid.
- [x] Add status badges for draft, pending review, approved, published, and rejected.
- [x] Add create, edit, duplicate, delete/archive, rejection-feedback, and theme preview actions.
- [x] Match `GET /api/themes/mine` response fields.

#### `/designer/new` - `frontend/src/pages/designer/ThemeEditorPage.jsx`

- [x] Add theme metadata: name, slug, category, subcategory, tier, tags, description, thumbnail, and banner.
- [x] Add background modes, asset uploads, overlay opacity, blur, and responsive device settings.
- [x] Add button shapes/styles, typography controls, palette presets, layout controls, and animation settings.
- [x] Add mobile/tablet/desktop preview using the shared profile renderer.
- [x] Implement save draft and submit-for-approval confirmation states.

#### `/designer/submissions` - `frontend/src/pages/designer/SubmissionsPage.jsx`

- [x] Build submission history table and status filters.
- [x] Add review feedback drawer and edit/resubmit action for rejected themes.
- [x] Add version, submitted date, reviewed date, and reviewer notes.
- [x] Match theme submit and moderation response fields.

#### `/designer/assets` - `frontend/src/pages/designer/AssetLibraryPage.jsx`

- [x] Build tabs for backgrounds, button templates, typography packs, palettes, and icons.
- [x] Add upload, preview, rename, delete, and reuse actions.
- [x] Validate file type, size, dimensions, and responsive asset variants.

#### `/designer/versions` - `frontend/src/pages/designer/ThemeVersionsPage.jsx`

- [x] Build version history list with semantic version, date, status, and changelog.
- [x] Add settings diff view and rollback confirmation.
- [x] Add version bump flow before resubmission.

### Super Admin Panel

#### `/admin` - `frontend/src/pages/admin/UsersPage.jsx`

- [ ] Build searchable/filterable user directory with tier, account type, country, and status filters.
- [ ] Add user detail drawer with profile, subscription, activity, and public-page links.
- [ ] Add suspend/reactivate, password-reset-link, and business-verification actions with confirmations.
- [ ] Keep all admin actions separate from creator user auth.

#### `/admin/designers` - `frontend/src/pages/admin/DesignersPage.jsx`

- [ ] Build designer directory with specialization, status, theme count, and approval rate.
- [ ] Add application review, category assignment, permissions, suspend, and reactivate actions.
- [ ] Add designer activity and portfolio detail view.

#### `/admin/themes` - `frontend/src/pages/admin/ThemeModerationPage.jsx`

- [ ] Build pending moderation queue with designer and submission metadata.
- [ ] Add asset validation panel for dimensions, file size, contrast, and typography checks.
- [ ] Add shared interactive preview with device switcher and `ProfileThemeProvider`.
- [ ] Add approve with tier/region selection and reject with required feedback notes.

#### `/admin/plans` - `frontend/src/pages/admin/PlansPage.jsx`

- [x] Build Free, Premium, Business, and Enterprise plan cards/table.
- [x] Add INR/USD monthly and annual pricing fields.
- [x] Add entitlement checklist, trial settings, active status, create, edit, and archive actions.
- [x] Match the admin plan endpoint response and preserve plan enum values.

#### `/admin/revenue` - `frontend/src/pages/admin/RevenuePage.jsx`

- [x] Build MRR, ARR, subscriptions, churn, ARPU, failed payments, and refunds metrics.
- [x] Add India versus international revenue chart and tier distribution.
- [x] Add transaction table with payment status and invoice actions.
- [x] Add date range, loading, no-data, and error states.

#### `/admin/support` - `frontend/src/pages/admin/SupportPage.jsx`

- [x] Build ticket inbox with status, priority, category, and assignment filters.
- [x] Add ticket detail thread, creator details, internal notes, and reply composer.
- [x] Add assignment, status update, canned response, and optimistic feedback states.

#### `/admin/features` - `frontend/src/pages/admin/FeatureFlagsPage.jsx`

- [ ] Build feature flag controls for maintenance mode, festive themes, beta designer tools, and country rollouts.
- [ ] Add confirmation for high-impact changes and maintenance message editing.
- [ ] Show rollout scope, current state, last updated time, and updating state.

#### `/admin/audit-logs` - `frontend/src/pages/admin/AuditLogsPage.jsx`

- [ ] Build read-only audit table with timestamp, actor, action, resource, and IP address.
- [ ] Add actor/action/resource/date filters and pagination.
- [ ] Add JSON before/after diff dialog with safe formatting and copy action.

#### `/admin/marketplace` - `frontend/src/pages/admin/MarketplaceAdminPage.jsx`

- [ ] Build theme category and regional bundle management.
- [ ] Add India Pack and Global Bundle configuration, pricing, availability, and promotion controls.
- [ ] Add marketplace validation and publish/unpublish states.

---

## Shared Frontend Work Remaining

### Phase 0: Foundation & Data Contracts

- [ ] Create `src/mocks/` repositories matching backend response shapes for profiles, links, socials, blocks, products, orders, leads, themes, plans, users, analytics, support, and audit logs.
- [ ] Add shared table, select, dropdown, slider, tooltip, toast, and drawer primitives after team lead approval.
- [ ] Add reusable data table, empty state, status badge, device frame, profile header, and profile block renderer components after approval.
- [ ] Add consistent loading, empty, error, success, and confirmation patterns.
- [ ] Keep frontend pages static-only until integration is explicitly authorized; isolate the current checkout fetch path behind a config switch.

### Phase 1: Identity, Creator Core & Public Profile

- [ ] Finish password recovery, admin login, profile editor, links, socials, sections, QR, theme browser, and public profile.
- [ ] Add route protection and separate `User` versus `AdminUser` session handling.
- [ ] Ensure public profile, designer preview, and admin moderation use the same theme renderer.

### Phase 2: Commerce & Engagement

- [ ] Build products, orders, campaigns, settings/domains, and checkout improvements.
- [ ] Upgrade leads from demo-only data to a complete mock CRM workflow.
- [ ] Add premium entitlement and upgrade UI states.

### Phase 3: Designer Studio

- [x] Finish theme dashboard, metadata editor, full canvas controls, asset library, submissions, and version history with mock workflows.
- [x] Add responsive preview validation for mobile, tablet, and desktop in the theme editor and asset library.

### Phase 4: Super Admin Operations

- [ ] Build users, designers, moderation, plans, revenue, support, feature flags, marketplace, and audit logs.
- [ ] Add admin confirmation, permission, and audit-event UI for sensitive actions.

### Phase 5: Integration & Production Hardening

- [ ] Create API client modules only after mock-first page workflows are accepted.
- [ ] Replace page-level constants with mock repositories, then swap repositories for API hooks one module at a time.
- [ ] Add auth guards, error boundaries, request cancellation, optimistic update rollback, and accessible announcements.
- [ ] Verify responsive layouts at 375px, 768px, and 1440px widths.
- [ ] Run `npm run lint` and `npm run build`; remove console errors and React warnings.

---

## Frontend Rules

1. **Static-first:** Do not add new frontend `fetch` or Axios calls until the integration phase is authorized. The existing checkout integration is tracked as an exception and must be isolated before broader static-only work continues.
2. **Identity isolation:** Creator pages use `User`; admin pages use `AdminUser`. Never add an admin role escape hatch to creator state.
3. **Theme contract:** Public profile styling comes only from `ProfileThemeProvider`, `resolveTheme.js`, and `themeTokens.js`. Do not hardcode profile theme values in page components.
4. **Shared preview:** Public profile, designer canvas, and theme moderation must reuse the same profile preview components.
5. **Existing patterns:** Extend current pages and shared primitives. Do not rewrite the route tree or add shared components without team lead approval.
6. **Accessibility:** Interactive controls need labels, keyboard access, visible focus states, and touch targets of at least 44px where practical.

---

## Work Priority & Milestone Road Map

```mermaid
flowchart TD
    A[Phase 0: Mock Repositories and Shared Primitives] --> B[Phase 1: Auth, Creator Core and Public Profile]
    A --> C[Phase 2: Commerce, Checkout and Engagement]
    A --> D[Phase 3: Designer Studio]
    B --> E[Phase 4: Super Admin Operations]
    C --> E
    D --> E
    E --> F[Phase 5: API Integration and Production Hardening]
```

1. **Immediate focus:** Finish auth recovery, profile editor, links, socials, public profile, and mock repositories.
2. **Next milestone:** Build products, orders, campaigns, settings/domains, and checkout mock mode.
3. **Following milestone:** Finish the designer canvas and submission/version workflows.
4. **Final feature milestone:** Build super admin operations and shared moderation previews.
5. **Hardening:** Add auth guards, API integration, accessibility, responsive verification, lint, and production build checks.

---

## Definition of Done

The frontend is complete when:

- [ ] No routed feature page renders `PlaceholderPage` or an inline placeholder.
- [ ] Every page has a working mock workflow with loading, empty, error, success, and responsive states where applicable.
- [ ] Mock data matches the backend controller response shapes and Mongoose enum values.
- [ ] Public profile, designer preview, and admin moderation use the same profile theme engine.
- [ ] Creator and admin identity/session boundaries are enforced in the UI.
- [ ] Checkout uses a controlled mock/live payment mode and displays a verified order result.
- [ ] All required routes are included in the relevant layout navigation.
- [ ] Mobile (375px), tablet (768px), and desktop (1440px+) layouts are verified.
- [ ] `npm run lint` and `npm run build` pass without new warnings or errors.
- [ ] Browser console is clean during the primary auth, creator, designer, admin, public profile, and checkout flows.
