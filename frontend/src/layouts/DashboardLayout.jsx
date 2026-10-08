import { Outlet } from 'react-router-dom';
import { LayoutDashboard, Link2, ShoppingBag, Inbox, BarChart3, Settings, Share2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

const NAV_ITEMS = [
  { label: 'Profile', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Links', to: '/dashboard/links', icon: Link2 },
  { label: 'Products', to: '/dashboard/products', icon: ShoppingBag },
  { label: 'Leads', to: '/dashboard/leads', icon: Inbox },
  { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Socials', to: '/dashboard/socials', icon: Share2 },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
];

/** Creator / Premium Admin panel shell — routes under /dashboard/*. */
export default function DashboardLayout({ user, onLogout, isLoggingOut }) {
  return (
    <AppShell panelName="Creator Dashboard" navItems={NAV_ITEMS} user={user} onLogout={onLogout} isLoggingOut={isLoggingOut}>
      <Outlet />
    </AppShell>
  );
}
