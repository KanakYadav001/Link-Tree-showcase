import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LoaderCircle, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Route protection for Creator Dashboard, Designer Studio, and Super Admin.
 * Handles loading states, missing sessions, unauthenticated redirects, and role authorization.
 */
export function ProtectedRoute({
  children,
  requireAdmin = false,
  requireDesigner = false,
}) {
  const { user, adminUser, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3 text-center">
          <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">Verifying secure session...</p>
        </div>
      </div>
    );
  }

  // 1. Admin route protection
  if (requireAdmin) {
    if (!adminUser) {
      return (
        <Navigate
          to="/admin/login"
          state={{ from: location, sessionExpired: true }}
          replace
        />
      );
    }
    return children;
  }

  // 2. Creator authentication check
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location, sessionExpired: true }}
        replace
      />
    );
  }

  // 3. Designer studio check (requires active authenticated creator/designer account)
  if (requireDesigner) {
    // If future role-based designer flags are added to user model, check here
    if (user.role && user.role !== 'designer' && user.role !== 'creator' && user.role !== 'admin') {
      return (
        <div className="flex min-h-svh w-full items-center justify-center bg-background p-6">
          <div className="max-w-md rounded-2xl border bg-card p-6 text-center shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold">Unauthorized Access</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              You do not have designer permissions to access the Theme Builder studio.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="outline" onClick={() => window.history.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
              </Button>
              <Button asChild>
                <a href="/dashboard">Return to Dashboard</a>
              </Button>
            </div>
          </div>
        </div>
      );
    }
  }

  return children;
}
