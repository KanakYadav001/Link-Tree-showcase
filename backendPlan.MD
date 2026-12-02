# Linktree Backend Plan

**Date:** 2026-09-16  
**Last reviewed:** 2026-09-25
**Scope:** Comprehensive Backend Implementation Plan, Current Progress, and Remaining Work Checklist.

---

## Executive Summary & Progress Tracking

The backend architecture is built on **Node.js, Express 5, and MongoDB (Mongoose)** with 22 scaffolded models.

### Status Overview:
- **Route Declarations:** 84 route declarations across the mounted route modules
- **Implemented Route Handlers:** 51 handlers currently have controller implementations
- **Stubbed Endpoints (`notImplemented`):** 33 endpoints still need implementation logic
- **Models Ready:** 22/22 Mongoose models fully scaffolded under `src/models/`
- **Commerce Progress:** Guest checkout and Razorpay payment settlement are implemented with idempotent MongoDB transaction handling; order management and checkout rate limiting remain in progress.

---

## Current State (Completed Work)

### 1. Backend Foundation & Architecture
- [x] Node.js, Express 5, MongoDB, and Mongoose setup with 22 core collections registered in `src/models/index.js`.
- [x] Strict identity separation between `User` (public creators/businesses) and `AdminUser` (staff).
- [x] Separate authentication middleware: `requireAuth`, `requireAdminAuth`, `requireRole`, and `requireTier`.
- [x] Shared `notImplemented()` stubbing mechanism for unbuilt endpoints.
- [x] `.env` configuration for MongoDB, JWT secrets, Nodemailer, ImageKit, and Google OAuth credentials.

### 2. Authentication & Security (Implemented)
- [x] `POST /api/auth/signup` — Transactional multi-document user registration (`User` + `Subscription` + `Profile` created atomically in a MongoDB session).
- [x] `POST /api/auth/login` — Email/password login with JWT cookie generation.
- [x] `POST /api/auth/logout` — Cookie clearance.
- [x] `POST /api/auth/otp/send` & `POST /api/auth/otp/verify` — Email OTP generation and verification via Nodemailer listener.
- [x] `POST /api/auth/password/forgot` & `POST /api/auth/password/reset` — OTP-based password recovery flow.
- [x] Passport Google OAuth (`GET /api/auth/google`, `GET /api/auth/google/callback`) — Google login with automatic user, subscription, and profile provisioning.

### 3. Profile & Core Creator Pages (Implemented)
- [x] `GET /api/profile` — Fetch current user's profile with populated theme and user details.
- [x] `PATCH /api/profile` — Update displayName, bio, slug, media, contact, CTA buttons, applied theme, theme overrides, and publication status.
- [x] Persist profile photo and cover image focal positions as part of profile media.
- [x] `POST /api/profile/qr` & `GET /api/profile/qr` — Generate QR code buffer via `qrcode` package, upload to ImageKit (`/qr_codes`), and retrieve URL.

### 4. Links Management (Implemented)
- [x] `GET /api/links` — List all links for the authenticated user's profile sorted by order.
- [x] `POST /api/links` — Create a new link for the user's profile.
- [x] `PATCH /api/links/:id` — Update link properties (title, url, type, isPinned, isFeatured, isHidden, order).
- [x] `PATCH /api/links/reorder` — Bulk update link ordering for the authenticated user's profile.
- [x] `DELETE /api/links/:id` — Delete a link owned by the user's profile.

### 5. Social Links (Implemented)
- [x] `GET /api/social-links` — List social links for the current user's profile.
- [x] `POST /api/social-links` — Add a social link.
- [x] `PATCH /api/social-links/:id` — Update a social link.
- [x] `DELETE /api/social-links/:id` — Remove a social link.

### 6. Content Blocks (Implemented)
- [x] `GET /api/content-blocks` — List content blocks for the current user's profile.
- [x] `POST /api/content-blocks` — Create a content block.
- [x] `PATCH /api/content-blocks/reorder` — Bulk reorder content blocks.
- [x] `PATCH /api/content-blocks/:id` — Update content block data or visibility.
- [x] `DELETE /api/content-blocks/:id` — Delete a content block.

### 7. Public Profile View (Implemented)
- [x] `GET /api/public/profiles/:slug` — Assembles published profile, applied theme, links, social links, and content blocks.
- [x] `GET /api/public/profiles/:slug/products` — Lists active public products for a creator's profile.
- [x] `POST /api/public/profiles/:slug/leads` — Captures public lead submissions.
- [x] `POST /api/public/links/:id/click` — Records raw public link click events.

### 8. Theme Marketplace & Designer Operations (Implemented)
- [x] `GET /api/themes` — List published themes filtered by category (`india`/`global`) and tier (`free`/`premium`).
- [x] `GET /api/themes/mine` — List themes created by the authenticated designer.
- [x] `POST /api/themes/mine` — Create a draft theme with auto-generated unique slug.
- [x] `PATCH /api/themes/mine/:id` — Update draft theme settings, assets, or metadata.
- [x] `POST /api/themes/mine/:id/submit` — Submit draft theme for admin moderation queue.
- [x] `GET /api/admin/themes/queue` — List pending draft themes awaiting moderation.
- [x] `POST /api/admin/themes/:id/approve` — Approve & publish theme + write `AuditLog` in a single Mongoose transaction.
- [x] `POST /api/admin/themes/:id/reject` — Reject theme with review notes + write `AuditLog` in a single Mongoose transaction.

### 9. Admin Authentication & Plans (Implemented)
- [x] `POST /api/admin/login` — Admin login with `AdminUser` collection validation and dedicated token.
- [x] `GET /api/admin/plans` & `GET /api/admin/plans/:id` — List and get subscription plans.
- [x] `POST /api/admin/plans` — Create subscription plan.
- [x] `PATCH /api/admin/plans/:id` — Update subscription plan details.
- [x] `DELETE /api/admin/plans/:id` — Soft/hard delete plan.

### 10. Products Management (Implemented)
- [x] `GET /api/products` — List the authenticated user's products for premium, business, and enterprise tiers.
- [x] `POST /api/products` — Create a physical, digital, or service product.
- [x] `PATCH /api/products/:id` — Update product details, stock, status, tags, and ordering.
- [x] `DELETE /api/products/:id` — Archive a product by hiding it.
- [x] `POST /api/products/:id/upload-image` — Upload a product image to ImageKit.
- [x] Persist configurable product image focal positions through product create/update.

---

## Implementation Order & Remaining Work

Below is the detailed list of what remains to be built across each phase.

### Phase 0: Backend Foundation & Production Hardening (Remaining Tasks)
- [ ] **Automated Test Suite**: Set up Jest or Node native runner for integration tests (Auth isolation, transaction rollback, ownership checks).
- [ ] **Request Validation Layer**: Implement input schema validation (e.g. Zod or Joi) for request bodies across all endpoints.
- [x] **Route-level Rate Limiting**: Auth endpoints (login, OTP, and password reset) and public endpoints (including lead submissions) are covered by the dedicated rate limiter. Checkout still needs a dedicated limiter.
- [ ] **Database Health Check**: Update `/api/health` to verify active MongoDB connection state rather than uptime only.
- [ ] **Pagination Helper**: Create a standardized pagination utility (`page`, `limit`, `totalCount`, `totalPages`) for list endpoints.

---

### Phase 1: Identity, Social Links, Content Blocks & Public Page (Remaining Tasks)

#### 1. Social Links Extras (`/api/social-links`)
- [x] `PATCH /api/social-links/bulk/reorder` — Bulk reorder social links.

---

### Phase 2: Commerce & Subscriptions (Remaining Tasks)

#### 1. Product Hardening (`/api/products`)
- [x] Fix product archive flow so it does not call `.save()` on a lean object.
- [ ] Enable update validators and add request validation for product fields.
- [ ] Validate uploaded image MIME types in addition to the existing 5 MB size limit.

#### 2. Guest Checkout & Orders (`/api/checkout` & `/api/orders`)
- [x] `POST /api/checkout` — Public guest order creation with server-side price snapshots, inventory validation, Razorpay order creation, and transactional `Order` + `Transaction` persistence.
- [ ] `GET /api/orders` — List orders received by current user as a seller (filter by status, date).
- [ ] `GET /api/orders/:id` — Get single order details with item breakdown and buyer contact info.
- [ ] `PATCH /api/orders/:id/status` — Update order fulfillment status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`).

#### 3. Payment Integration & Webhook Worker (`src/services/payments/` & `/api/checkout/webhook`)
- [ ] **Shared Payment Service**: Implement gateway integration (Razorpay / Stripe) for payment creation & signature verification.
- [x] `POST /api/checkout/webhook` — Razorpay signature verification with idempotent payment settlement using a **Mongoose Transaction**:
   1. Update the existing `Transaction` document with payment ID, signature, and succeeded status.
   2. Mark `Order.paymentStatus = 'paid'`.
   3. Decrement finite `Product.stock` counts.
   4. Increment `Product.salesCount`.
- [ ] Add a dedicated rate limiter for public checkout and payment verification routes.

#### 4. Subscriptions & Tier Entitlements (`/api/subscriptions`)
- [ ] `GET /api/subscriptions` — Fetch active user subscription and plan entitlements.
- [ ] `POST /api/subscriptions/upgrade` — Initiate subscription upgrade checkout.
- [ ] `POST /api/subscriptions/cancel` — Cancel active subscription at period end.
- [ ] **Tier Synchronization**: Transactionally update `User.subscription.tier` entitlement cache upon payment webhook receipt.

#### 5. Leads Inbox (`/api/leads`)
- [ ] `GET /api/leads` — List leads captured for current user with filtering, search, and pagination.
- [ ] `PATCH /api/leads/:id/status` — Update lead status (`new`, `contacted`, `converted`, `archived`).
- [ ] `POST /api/leads/:id/notes` — Append internal staff note to lead.
- [ ] `GET /api/leads/export` — Export leads in CSV format.

---

### Phase 3: Analytics, Campaigns & Collaboration (Remaining Tasks)

#### 1. Analytics Engine (`/api/analytics`)
- [ ] `POST /api/analytics/events` — Ingest raw analytics event (`profile_view`, `link_click`, `product_view`, `purchase`).
- [ ] `GET /api/analytics` — Fetch aggregated analytics overview (views, clicks, CTR, top links).
- [ ] `GET /api/analytics/daily` — Fetch daily stats series from `AnalyticsDailyStat`.
- [ ] **Daily Rollup Worker/Cron**: Background job to aggregate raw append-only `AnalyticsEvent` records into `AnalyticsDailyStat` rollups.

#### 2. Campaigns (`/api/campaigns`)
- [ ] `GET /api/campaigns` — List user's promotional campaigns (premium/business tier).
- [ ] `POST /api/campaigns` — Create campaign (banner, discount code, announcement, date range).
- [ ] `PATCH /api/campaigns/:id` — Update campaign configuration.
- [ ] `DELETE /api/campaigns/:id` — Delete/archive campaign.

#### 3. Team Member Collaboration (`/api/team-members`)
- [ ] `GET /api/team-members` — List team members associated with business profile.
- [ ] `POST /api/team-members/invite` — Invite new team member via email with role (`editor`, `product_manager`, `marketing_manager`).
- [ ] `POST /api/team-members/accept` — Accept invitation token.
- [ ] `PATCH /api/team-members/:id` — Update team member permissions/role.
- [ ] `DELETE /api/team-members/:id` — Revoke team member access.

#### 4. Notifications (`/api/notifications`)
- [ ] `GET /api/notifications` — List system and account notifications for authenticated user.
- [ ] `PATCH /api/notifications/:id/read` — Mark notification as read.

---

### Phase 4: Custom Domains & Marketplace Enhancements (Remaining Tasks)

#### 1. Custom Domains (`/api/domains`)
- [ ] `GET /api/domains` — Get custom domain configuration for user's profile.
- [ ] `POST /api/domains` — Connect custom domain (generate DNS verification CNAME/TXT token).
- [ ] `POST /api/domains/:id/verify` — Asynchronously check DNS records and update domain status (`pending` -> `verified`).
- [ ] `DELETE /api/domains/:id` — Disconnect custom domain.

#### 2. Theme Marketplace Enhancements
- [ ] **Asset Upload Validation**: Validate image dimensions and file sizes for theme previews/thumbnails before saving.
- [ ] **Theme Version History**: Track version changes when themes are updated post-approval.

---

### Phase 5: Super Admin & Platform Operations (Remaining Tasks)

#### 1. Admin User Management (`/api/admin/users`)
- [ ] `GET /api/admin/users` — Search and filter creator users with pagination, subscription tier, and status.
- [ ] `PATCH /api/admin/users/:id/suspend` — Suspend or reactivate user account + log action in `AuditLog`.

#### 2. Support Ticket Operations (`/api/admin/support-tickets` & `/api/support-tickets`)
- [ ] `GET /api/admin/support-tickets` — Admin list of support tickets filtered by status and priority.
- [ ] `PATCH /api/admin/support-tickets/:id` — Assign ticket to admin agent or update ticket status.
- [ ] `POST /api/admin/support-tickets/:id/messages` — Add admin response message to support ticket.
- [ ] `GET /api/support-tickets` & `POST /api/support-tickets` — User ticket management endpoints.

#### 3. Audit Logs (`/api/admin/audit-logs`)
- [ ] `GET /api/admin/audit-logs` — Read-only audit log search filtered by actor, action type, target model, and date range.

#### 4. Platform Reporting
- [ ] `GET /api/admin/reports/summary` — Aggregate platform-wide reports (MRR, user conversion rate, active profiles, top themes).

---

## Security & Data Integrity Rules

Every new backend endpoint MUST adhere to these rules:

1. **Identity Isolation**: Keep `User` and `AdminUser` routes completely segregated. Never grant admin rights to a `User`.
2. **Owner Scoping**: Scope all creator queries strictly to `owner: req.user._id` or `profile: req.user.profile`.
3. **Transaction Protection**: Multi-document mutations (payments, stock decrements, subscription changes, theme approval + audit logs) must execute inside a MongoDB transaction (`session.withTransaction`).
4. **Idempotent Webhooks**: Payment and external webhooks must safely ignore duplicate deliveries using transaction checks or idempotency keys.
5. **Enums & Inputs**: Validate ObjectIds, string enums, and request body structures. Reject unknown fields.
6. **No Client-side Trust**: Never accept price, stock, or seller IDs directly from client checkout requests.

---

## Work Priority & Milestone Road Map

```mermaid
flowchart TD
   A[Phase 0: Testing & Validation Layer] --> B[Phase 1: Social Links Extras]
   B --> C[Phase 2: Guest Checkout, Payments & Subscriptions]
    C --> D[Phase 3: Analytics Rollups, Campaigns & Team Members]
    D --> E[Phase 4: Custom Domains]
    E --> F[Phase 5: Admin User Management, Support & Audit Logs]
```

1. **Immediate Focus (Phase 0 and Phase 1 completion)**:
   - Set up automated tests and request validation.
   - Implement social-link reordering.
2. **Next Milestone (Phase 2 Commerce)**:
   - Build checkout, order management, payment webhook handling with transactions, and subscription upgrades.
3. **Following Milestones (Phase 3 & Beyond)**:
   - Ingest analytics and setup daily rollup worker.
   - Build team members, custom domain DNS verification, and admin user management.

---

## Definition of Done

The backend is complete when:
- No declared route returns HTTP `501` through `notImplemented()`.
- Every user/admin endpoint enforces authentication, authorization, and ownership scoping.
- Payment, order stock, subscription activation, and theme review workflows execute atomically inside transactions.
- Webhooks process idempotently without duplicating side-effects.
- Unit and integration tests pass cleanly with coverage across core user and admin flows.
- Production environment variables, health checks, error logging, and rate limiters are active.

