import { Route, Routes } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

import PublicLayout from '@/layouts/PublicLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import DesignerLayout from '@/layouts/DesignerLayout';
import AdminLayout from '@/layouts/AdminLayout';

import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import AdminLoginPage from '@/pages/auth/AdminLoginPage';
import PublicProfilePage from '@/pages/public/PublicProfilePage';
import CheckoutPage from '@/pages/checkout/checkOut';

import ProfileEditorPage from '@/pages/dashboard/ProfileEditorPage';
import LinksPage from '@/pages/dashboard/LinksPage';
import ProductsPage from '@/pages/dashboard/ProductsPage';
import LeadsPage from '@/pages/dashboard/LeadsPage';
import AnalyticsPage from '@/pages/dashboard/AnalyticsPage';
import SettingsPage from '@/pages/dashboard/SettingsPage';
import OrdersPage from '@/pages/dashboard/OrdersPage';
import CampaignsPage from '@/pages/dashboard/CampaignsPage';
import QrCodePage from '@/pages/dashboard/QrCodePage';
import SectionsPage from '@/pages/dashboard/SectionsPage';
import ThemesBrowserPage from '@/pages/dashboard/ThemesBrowserPage';
import SocialLinksPage from '@/pages/dashboard/SocialLinksPage';
import HomePage from '@/pages/HomePage';

import MyThemesPage from '@/pages/designer/MyThemesPage';
import ThemeEditorPage from '@/pages/designer/ThemeEditorPage';
import SubmissionsPage from '@/pages/designer/SubmissionsPage';
import AssetLibraryPage from '@/pages/designer/AssetLibraryPage';
import ThemeVersionsPage from '@/pages/designer/ThemeVersionsPage';

import UsersPage from '@/pages/admin/UsersPage';
import ThemeModerationPage from '@/pages/admin/ThemeModerationPage';
import PlansPage from '@/pages/admin/PlansPage';
import SupportPage from '@/pages/admin/SupportPage';
import AuditLogsPage from '@/pages/admin/AuditLogsPage';
import DesignersPage from '@/pages/admin/DesignersPage';
import RevenuePage from '@/pages/admin/RevenuePage';
import FeatureFlagsPage from '@/pages/admin/FeatureFlagsPage';
import MarketplaceAdminPage from '@/pages/admin/MarketplaceAdminPage';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function App() {
  const { user, adminUser, logout } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />

      {/* Creator / Premium Admin Panel */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      >
        <Route index element={<ProfileEditorPage />} />
        <Route path="links" element={<LinksPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="campaigns" element={<CampaignsPage />} />
        <Route path="qr" element={<QrCodePage />} />
        <Route path="sections" element={<SectionsPage />} />
        <Route path="socials" element={<SocialLinksPage />} />
        <Route path="themes" element={<ThemesBrowserPage />} />
      </Route>

      {/* Graphic Designer Panel */}
      <Route
        path="/designer"
        element={
          <ProtectedRoute requireDesigner>
            <DesignerLayout user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      >
        <Route index element={<MyThemesPage />} />
        <Route path="new" element={<ThemeEditorPage />} />
        <Route path="submissions" element={<SubmissionsPage />} />
        <Route path="assets" element={<AssetLibraryPage />} />
        <Route path="versions" element={<ThemeVersionsPage />} />
      </Route>

      {/* Super Admin Panel */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminLayout user={adminUser} />
          </ProtectedRoute>
        }
      >
        <Route index element={<UsersPage />} />
        <Route path="themes" element={<ThemeModerationPage />} />
        <Route path="plans" element={<PlansPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
        <Route path="designers" element={<DesignersPage />} />
        <Route path="revenue" element={<RevenuePage />} />
        <Route path="features" element={<FeatureFlagsPage />} />
        <Route path="marketplace" element={<MarketplaceAdminPage />} />
      </Route>

      {/* Public page — kept last so it doesn't swallow the routes above */}
      <Route element={<PublicLayout />}>
        <Route path="/:slug" element={<PublicProfilePage />} />
      </Route>

      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
