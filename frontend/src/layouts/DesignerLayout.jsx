import { Outlet } from 'react-router-dom';
import { Palette, PlusCircle, Send, FolderKanban, History } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

const NAV_ITEMS = [
  { label: 'My Themes', to: '/designer', icon: Palette },
  { label: 'New Theme', to: '/designer/new', icon: PlusCircle },
  { label: 'Submissions', to: '/designer/submissions', icon: Send },
  { label: 'Asset Library', to: '/designer/assets', icon: FolderKanban },
  { label: 'Theme Versions', to: '/designer/versions', icon: History },
];

/** Graphic Designer Panel shell — no-code theme builder, routes under /designer/*. */
export default function DesignerLayout({ user, onLogout, isLoggingOut }) {
  return (
    <AppShell panelName="Designer Panel" navItems={NAV_ITEMS} user={user} onLogout={onLogout} isLoggingOut={isLoggingOut}>
      <Outlet />
    </AppShell>
  );
}
