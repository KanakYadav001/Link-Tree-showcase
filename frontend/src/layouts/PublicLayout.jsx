import { Outlet } from 'react-router-dom';

/**
 * Wraps every public page (linktree.bio/:slug). Deliberately has NO app chrome
 * (no sidebar/topbar) — the actual visual styling comes from <ProfileThemeProvider>
 * inside the page itself, driven by that profile's Theme + themeOverrides.
 */
export default function PublicLayout() {
  return (
    <div className="min-h-svh w-full">
      <Outlet />
    </div>
  );
}
