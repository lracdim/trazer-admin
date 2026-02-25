import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { useThemeStore } from './stores/themeStore';
import ProtectedRoute from './components/ProtectedRoute';
import SupervisorRoute from './components/SupervisorRoute';
import SupervisorLayout from './components/SupervisorLayout';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './components/AdminLayout';
import { Toaster } from 'react-hot-toast';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import StartShiftPage from './pages/StartShiftPage';
import ScanPage from './pages/ScanPage';
import IncidentPage from './pages/IncidentPage';
import ShiftSummaryPage from './pages/ShiftSummaryPage';

// Supervisor pages
import SupervisorDashboard from './pages/supervisor/DashboardPage';
import ShiftDetailPage from './pages/supervisor/ShiftDetailPage';
import GuardsPage from './pages/supervisor/GuardsPage';
import GuardProfilePage from './pages/supervisor/GuardProfilePage';
import SitesPage from './pages/supervisor/SitesPage';
import LiveMapPage from './pages/supervisor/LiveMapPage';
import AlertsPage from './pages/supervisor/AlertsPage';

// Admin pages
import AdminDashboard from './pages/admin/DashboardPage';
import AdminProfilePage from './pages/admin/ProfilePage';
import AdminOrganizationPage from './pages/admin/OrganizationPage';
import AdminBillingPage from './pages/admin/BillingPage';
import AdminSettingsPage from './pages/admin/SettingsPage';
import AdminIntegrationsPage from './pages/admin/IntegrationsPage';
import AdminApiKeysPage from './pages/admin/ApiKeysPage';
import AdminAuditLogsPage from './pages/admin/AuditLogsPage';
import AdminSchedulePage from './pages/admin/SchedulePage';
import AdminIncidentReportsPage from './pages/admin/IncidentReportsPage';
import DownloadAppPage from './pages/admin/DownloadAppPage';

const ADMIN_ROLES = ['owner', 'admin', 'manager'];

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    hydrate();
    initTheme();
  }, [hydrate, initTheme]);

  // Determine default redirect based on role
  const defaultRoute = isAuthenticated
    ? ADMIN_ROLES.includes(user?.role || '')
      ? '/admin'
      : user?.role === 'supervisor'
        ? '/supervisor'
        : '/dashboard'
    : '/login';

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={isAuthenticated ? <Navigate to={defaultRoute} /> : <LoginPage />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to={defaultRoute} /> : <RegisterPage />} />

        {/* Guard routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/start-shift" element={<ProtectedRoute><StartShiftPage /></ProtectedRoute>} />
        <Route path="/scan" element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
        <Route path="/incident" element={<ProtectedRoute><IncidentPage /></ProtectedRoute>} />
        <Route path="/summary" element={<ProtectedRoute><ShiftSummaryPage /></ProtectedRoute>} />

        {/* Supervisor routes */}
        <Route
          path="/supervisor"
          element={
            <SupervisorRoute>
              <SupervisorLayout />
            </SupervisorRoute>
          }
        >
          <Route index element={<SupervisorDashboard />} />
          <Route path="map" element={<LiveMapPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="shifts/:id" element={<ShiftDetailPage />} />
          <Route path="guards" element={<GuardsPage />} />
          <Route path="guards/:id" element={<GuardProfilePage />} />
          <Route path="sites" element={<SitesPage />} />
          <Route path="download" element={<DownloadAppPage />} />
        </Route>

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          {/* Operational pages (same as supervisor) */}
          <Route path="map" element={<LiveMapPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="shifts/:id" element={<ShiftDetailPage />} />
          <Route path="guards" element={<GuardsPage />} />
          <Route path="guards/:id" element={<GuardProfilePage />} />
          <Route path="sites" element={<SitesPage />} />
          <Route path="schedule" element={<AdminSchedulePage />} />
          <Route path="incidents" element={<AdminIncidentReportsPage />} />
          {/* Admin-only pages */}
          <Route path="profile" element={<AdminProfilePage />} />
          <Route path="organization" element={<AdminOrganizationPage />} />
          <Route path="billing" element={<AdminBillingPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="integrations" element={<AdminIntegrationsPage />} />
          <Route path="api" element={<AdminApiKeysPage />} />
          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
          <Route path="download" element={<DownloadAppPage />} />
        </Route>

        {/* Default redirect */}
        <Route path="*" element={<Navigate to={defaultRoute} />} />
      </Routes>
      <Toaster position="top-right" />
    </BrowserRouter>
  );
}

