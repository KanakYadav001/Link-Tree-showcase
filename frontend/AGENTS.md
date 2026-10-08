# AGENTS.md — Frontend

Read [`/AGENTS.md`](../AGENTS.md) first for cross-cutting rules. This file covers frontend-specific conventions.

## Stack
React 19, Vite, Tailwind CSS v4 (CSS-based config, not `tailwind.config.js`), shadcn-style components, React Router v7, Framer Motion. Plain JavaScript (JSX), no TypeScript. Path alias `@` → `frontend/src`, configured in both `vite.config.js` and `jsconfig.json`.

## Where things go

| You're building | Put it in | Notes |
|---|---|---|
| A generic primitive (button, input, dialog, table...) | `src/components/ui/` | shadcn conventions — `cva` for variants, `cn()` from `src/lib/utils.js` for class merging. Check here before writing a one-off styled element. |
| A composed form pattern | `src/components/form/` | `FormField.jsx` wraps Label + control + error — use it, don't hand-roll form layout per page |
| A cross-page shared component | `src/components/shared/` | e.g. `StatusBadge` (schema-enum → badge color map), `PlaceholderPage` (stub scaffold), `ProfileLinkButton` (themed public-page link) |
| A panel's sidebar/topbar shell | `src/layouts/` | Four thin wrappers (`DashboardLayout`, `DesignerLayout`, `AdminLayout`, `PublicLayout`) around the shared `src/components/layout/AppShell.jsx`. Add nav items to the relevant layout's `NAV_ITEMS` array, don't build a new sidebar. |
| A routed page | `src/pages/<panel>/` | Register the route in `src/App.jsx`. Most pages already exist as either a working example or a `<PlaceholderPage>` stub — replace the stub's children, don't delete the file and start over. |

## The theme engine — read before touching `pages/public/` or `pages/designer/`

Two separate token systems coexist in `src/index.css`, and mixing them up is the most likely mistake here:

1. **App chrome tokens** (`--background`, `--primary`, `--border`, ...) style the SaaS product itself — dashboard, designer panel, admin panel. Standard shadcn convention, static, set once in `:root`/`.dark`.
2. **Profile theme tokens** (`--profile-*`) style a *creator's public page*. These are **never** hardcoded in a component. They're computed at runtime by `src/theme/resolveTheme.js` from a `Theme.settings` document + a `Profile.themeOverrides` override, then injected as inline CSS custom properties by `<ProfileThemeProvider>` (`src/theme/ThemeProvider.jsx`).

The contract for what `Theme.settings` contains lives in `src/theme/themeTokens.js` (`DEFAULT_THEME_SETTINGS`) — keep it in sync with `backend/src/models/Theme.js` if you change it. Both the Public Profile page and the Designer Canvas preview must render through the *same* `<ProfileThemeProvider>` + `<ProfileLinkButton>` pair — see `pages/public/PublicProfilePage.jsx` and `pages/designer/ThemeEditorPage.jsx` for the reference pattern. If moderation (`pages/admin/ThemeModerationPage.jsx`) needs a preview, reuse this pattern too rather than writing a second renderer.

## Data fetching — static only for now

**Current phase: frontend work is static-only.** Build pages against mock/local data (see the `MOCK_*` constants at the top of `PublicProfilePage.jsx` and `App.jsx`) and don't wire real `fetch`/API calls to the backend yet — that integration is a later, separate phase once each module's endpoints are actually built (see `TEAM_PLAN.md`). Structure your mock data and render logic to match the response shape `backend/src/controllers/*` already returns, so the eventual swap-in is a one-line change, not a rewrite.

## Reuse components — don't add new ones yourself

Before building anything, check `src/components/ui/`, `src/components/shared/`, and `src/components/form/` for something that already does the job. Compose and extend what's there (variants, props, wrapping) rather than writing a parallel one-off component.

**If none of them fit and you genuinely need a new shared component, don't add it yourself.** Ask your team lead — they add it to the shared library (or approve you adding it under their review). This keeps the component set consistent instead of accumulating slightly-different duplicates from different devs solving the same problem. See `TEAM_PLAN.md` → Team Policies.

Check `frontend/components.json` first, though — it's configured for `npx shadcn add <component>` against this project's existing token setup (`cssVariables: true`, `baseColor: neutral`, aliases already pointed at `@/components`, `@/lib`, `@/hooks`). A missing primitive is often one `shadcn add` away; flag it to your lead either way before pulling it in.
