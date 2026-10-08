import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

/**
 * Generic sidebar + topbar shell shared by every internal panel (Creator
 * Dashboard, Premium Admin, Designer Panel, Super Admin). Each panel supplies
 * its own nav items and title — don't build a new sidebar per panel, extend
 * this one so panel chrome (spacing, active states, header) stays consistent.
 *
 * @param {{ label: string, to: string, icon?: React.ComponentType }[]} navItems
 */
export function AppShell({ panelName, navItems, user, onLogout, isLoggingOut, children }) {
  return (
    <div className="app-shell flex min-h-svh w-full">
      <aside className="app-shell-sidebar hidden shrink-0 flex-col md:flex">
        <div className="app-shell-brand flex h-14 items-center border-b px-5">
          <span className="app-shell-brand-title text-sm font-semibold tracking-tight">Link Tree <span>· {panelName}</span></span>
        </div>
        <nav className="app-shell-nav flex flex-1 flex-col gap-1 p-3">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'app-shell-nav-item flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'app-shell-nav-item-active bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              {Icon && <Icon className="h-4 w-4" />}
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="app-shell-body flex min-w-0 flex-1 flex-col">
        <header className="app-shell-header flex h-14 items-center justify-between border-b px-4 md:px-6">
          <span className="text-sm font-medium text-muted-foreground md:hidden">{panelName}</span>
          <div className="app-shell-user ml-auto flex items-center gap-3">
            {user && (
              <>
                <span className="hidden text-sm text-muted-foreground sm:inline">{user.fullName}</span>
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{user.fullName?.[0]?.toUpperCase() ?? '?'}</AvatarFallback>
                </Avatar>
              </>
            )}
            {onLogout && (
              <Button type="button" variant="ghost" size="sm" onClick={onLogout} disabled={isLoggingOut}>
                <LogOut />
                <span className="hidden sm:inline">{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
              </Button>
            )}
          </div>
        </header>
        <main className="app-shell-main min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
