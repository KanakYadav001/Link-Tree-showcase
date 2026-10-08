import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Users, ShieldCheck, CreditCard, LifeBuoy, ScrollText, TrendingUp } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { submitAdminAuthRequest } from '@/pages/auth/authApi';

const NAV_ITEMS = [
  { label: 'Users', to: '/admin', icon: Users },
  { label: 'Theme Moderation', to: '/admin/themes', icon: ShieldCheck },
  { label: 'Plans & Billing', to: '/admin/plans', icon: CreditCard },
  { label: 'Revenue', to: '/admin/revenue', icon: TrendingUp },
  { label: 'Support', to: '/admin/support', icon: LifeBuoy },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ScrollText },
];

/** Super Admin Panel shell - internal Link Tree ops only, routes under /admin/*. */
export default function AdminLayout({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await submitAdminAuthRequest('logout');
    } finally {
      sessionStorage.removeItem('adminSession');
      setIsLoggingOut(false);
      navigate('/admin/login', { replace: true, state: { loggedOut: true, from: location.pathname } });
    }
  }

  return (
    <AppShell panelName="Super Admin" navItems={NAV_ITEMS} user={user} onLogout={handleLogout} isLoggingOut={isLoggingOut}>
      <Outlet />
    </AppShell>
  );
}
