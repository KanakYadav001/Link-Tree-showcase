# Link Tree: Remaining Work

**Review date:** 2026-09-14  
**Status:** Early vertical slice; not production-ready  
**Baseline:** Repository source, `TEAM_PLAN.md`, architecture instructions, and the supplied product specification.

## Executive Summary

The project has a sound foundation but is not yet an end-to-end SaaS product. The working vertical slices are:

- User signup, login, and logout.
- Public profile read API.
- Theme listing, draft creation, submission, approval, and rejection.
- Admin login and plan CRUD APIs.
- Shared frontend layouts and theme preview engine.
- All planned database models.

The critical gaps are the missing profile/link/product/order/lead/admin operations, payment and subscription workflows, analytics ingestion, real frontend persistence, route protection, tests, and production operations.

## API Completion Count

The PDF describes product capabilities, not a fixed REST contract, so an exact final API count cannot be determined from the PDF alone. The numbers below separate verified repository facts from the planning estimate.

### Verified repository baseline

| Area | Current count | Meaning |
|---|---:|---|
| Backend route declarations | 38 | Routes currently declared under `backend/src/routes/` |
| Backend implemented endpoints | 19 | Auth, health, public profile, themes, admin login/moderation, and plan CRUD |
| Backend stubbed endpoints | 19 | Routes still returning `501` through `notImplemented()` |
| Frontend real API calls | 0 | Frontend currently uses mock/local data; no `fetch` or Axios request is implemented |
| Frontend API integrations remaining for current backend | 19 | Existing implemented backend endpoints still need client-side integration after the static-only phase |

### Minimum additional backend API estimate

The following capabilities from the PDF have no route declared yet. This is a conservative planning estimate, assuming one endpoint for each independently callable operation. It excludes internal workers and third-party provider SDK methods.

| Missing capability | Minimum new endpoints |
|---|---:|
| Profile update | 1 |
| OTP send/verify, password recovery, Google OAuth | 5 |
| Social-link CRUD | 4 |
| Content-block CRUD and reorder | 5 |
| Public click tracking | 1 |
| QR generation | 1 |
| Custom-domain connect, verify, status, remove | 4 |
| Guest checkout and checkout status | 2 |
| Payment create, verify, webhook | 3 |
| Subscription upgrade, cancel, billing status | 3 |
| Campaign CRUD and activation | 5 |
| Analytics ingestion and dashboard summaries | 3 |
| Team invite, accept, list, revoke | 4 |
| Notifications create, list, read state | 3 |
| **Minimum additional endpoints not yet declared** | **44** |

**Planning total:** 19 existing stubs + 44 additional endpoint families = **at least 63 backend API implementations remaining**. This minimum excludes extra endpoints likely needed for public product browsing, lead capture, designer asset/version management, designer administration, revenue reporting, feature flags, country rollout, and marketplace bundles. The final total will therefore be higher if those PDF capabilities receive dedicated endpoints.

**Frontend equivalent:** 0 real API integrations exist today. At minimum, the frontend will need integrations for the 19 existing implemented endpoints, the 19 stubbed endpoints once completed, and the 44 additional endpoint families above: **at least 82 frontend API integration tasks**. This is an integration-task count, not a unique URL count; one backend endpoint may be consumed by multiple screens.

### API counting rule

- Backend route = one HTTP endpoint.
- Frontend integration = one screen/action connected to an API.
- Models, background workers, and payment-provider SDK calls are not counted as APIs.
- Recalculate the estimate after the final API contract is approved.

## Priority and Ownership

| Priority | Meaning | Suggested owner |
|---|---|---|
| P0 | Blocks a secure, demonstrable MVP or release | Team lead + all teams |
| P1 | Required for the first usable creator/public-page release | Team 1 |
| P2 | Required for commerce and business plans | Team 2 |
| P3 | Required for the theme marketplace and platform operations | Team 3 |
| P4 | Production hardening and future scope | Platform/shared |

## P0: Foundation and Release Blockers

- [ ] Add the missing `.env.example` file.
- [ ] Document MongoDB replica-set or Atlas setup for transactions.
- [ ] Add backend tests and CI checks.
- [ ] Add validation, pagination, error, and authorization standards.
- [ ] Fix the frontend `jsconfig.json` deprecation warning.
- [ ] Add security checks, logging, health checks, and deployment configuration.

**Exit criteria:** a clean documented local setup, repeatable CI checks, transaction-capable MongoDB, and automated authorization tests.

## P1: Identity and Public-Page MVP

### Backend

- [ ] Add profile update API.
- [ ] Implement link list, create, update, delete, and reorder APIs.
- [ ] Add social-link and content-block APIs.
- [ ] Add click tracking and QR generation.
- [ ] Add custom-domain verification.
- [ ] Add OTP, password recovery, and Google login.

### Frontend

- [ ] Connect Login and Signup to the backend.
- [ ] Add authentication state and protected routes.
- [ ] Finish Profile Editor, Links, and Settings pages.
- [ ] Load public profiles by URL slug instead of mock data.
- [ ] Render social links, content blocks, and CTA buttons.

**Exit criteria:** a creator can sign up, authenticate, edit a profile, manage links, open a public slug, and share a QR code. Ownership and unauthenticated access rules are tested.

## P2: Commerce and Engagement

### Products and orders

- [ ] Build product CRUD APIs and Products page.
- [ ] Build public checkout and seller order APIs.
- [ ] Add product grid and purchase/inquiry controls to public profiles.

### Payments and subscriptions

- [ ] Create one shared payment service.
- [ ] Add payment creation, verification, and webhook handling.
- [ ] Make payment, order, and stock updates transactional.
- [ ] Add subscription upgrade, renewal, cancellation, and refund handling.

### Leads, campaigns, analytics, and collaboration

- [ ] Build lead capture, list, status, notes, and export APIs.
- [ ] Build campaign APIs.
- [ ] Add analytics ingestion and daily rollup worker.
- [ ] Connect the Analytics page to rollup data.
- [ ] Build team invite and notification APIs.

**Exit criteria:** a premium business can publish a product, receive a paid order or lead, manage it, see accurate rollups, and retain correct inventory and subscription access after retries or webhook delivery.

## P3: Designer and Admin Operations

### Designer experience

- [ ] Finish My Themes and Submissions pages.
- [ ] Add background, typography, button, layout, component, animation, and asset controls.
- [ ] Add theme asset and version management.

### Super Admin experience

- [ ] Finish Users, Theme Moderation, Plans, Support, and Audit Logs pages.
- [ ] Build user suspend/reactivate, support-ticket, and audit-log APIs.
- [ ] Reuse the same read-only theme preview in moderation.
- [ ] Add admin permission checks and platform notifications.

**Exit criteria:** designers can submit and maintain themes, admins can review and operate the platform, and every sensitive admin/moderation action creates an audit record transactionally where required.

## P4: Production Completion and Future Scope

- [ ] Remove all required `PlaceholderPage` screens and mock-only flows.
- [ ] Add loading, empty, error, and success states.
- [ ] Complete accessibility, responsive, and performance testing.
- [ ] Add image storage, upload validation, monitoring, backups, and deployment.
- [ ] Add end-to-end tests for main user journeys.
- [ ] Add regional pricing, language collections, bundles, and marketplace features.

## Current Backend Inventory

### Implemented or usable reference code

- Auth signup, login, and logout.
- Public profile read endpoint.
- Published theme listing.
- Designer theme draft, update, and submission endpoints.
- Admin login and theme moderation endpoints.
- Admin plan CRUD endpoints.
- Authentication, role, tier, and security middleware.

### Current 501 route surface

The following route handlers still call `notImplemented()`:

- Links: 5 endpoints.
- Products: 4 endpoints.
- Orders: 3 endpoints.
- Leads: 3 endpoints.
- Admin users/support/audit: 4 endpoints.

The `notImplemented()` utility itself is expected infrastructure; the route usages above are the remaining implementation work.

### Backend areas without routes or services

Profile update, social links, content blocks, guest checkout, payments/webhooks, subscription upgrades, campaigns, analytics ingestion/rollups, team collaboration, notifications, QR generation, custom-domain verification, OTP, and Google OAuth.

## Current Frontend Inventory

### Placeholder pages

`Links`, `Products`, `Settings`, `My Themes`, `Submissions`, `Users`, `Theme Moderation`, `Plans`, `Support`, and `Audit Logs` currently render `PlaceholderPage`.

### Partial or mock-only pages

- Login and Signup do not submit to the backend.
- Profile Editor does not save changes.
- Theme Editor save and submit actions are incomplete.
- Public Profile uses mock data.
- `App.jsx` uses `MOCK_USER` and has no real route guards.
- Leads and Analytics use mock data.

## Important Architecture Rules

- Keep `User` and `AdminUser` as separate identity collections.
- Use the existing auth, role, and tier middleware.
- Use transactions for payment/order/stock, subscription activation, and moderation/audit writes.
- Do not add new models without checking the existing 22-model set.
- Keep frontend API wiring behind the current static-only project phase.
- Reuse the shared theme provider for public, designer, and moderation previews.

## Definition of Done

- [ ] No required API returns `501`.
- [ ] No required page uses `PlaceholderPage`.
- [ ] Frontend uses real backend data.
- [ ] Authentication and permissions are tested.
- [ ] Payments, orders, stock, and subscriptions are transactional.
- [ ] Frontend lint/build and backend tests pass.
- [ ] Main user journeys work on desktop and mobile.

## Recommended Execution Order

1. P0 setup, security conventions, test harness, and environment documentation.
2. P1 profile, links, auth/session handling, and public-page persistence.
3. P2 products, checkout, payments, orders, and subscription entitlements.
4. P2 leads, analytics, campaigns, collaboration, and notifications.
5. P3 designer canvas and admin operations, using shared theme preview logic.
6. P4 frontend polish, end-to-end QA, deployment, monitoring, and future marketplace features.

`TEAM_PLAN.md` is directionally useful but stale: theme draft/submission/moderation, admin login, and plan CRUD are already implemented. This file should be updated as each item reaches acceptance, with the source code and tests treated as the final status authority.