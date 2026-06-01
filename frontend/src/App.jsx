import { Routes, Route } from 'react-router-dom';
import { ROLES } from './utils/constants';
import { ProtectedRoute, RoleRoute } from './routes/guards';
import DashboardLayout from './components/layout/DashboardLayout';

// Public
import Landing from './pages/Landing';
import NotFound from './pages/NotFound';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOtp from './pages/auth/VerifyOtp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Shared management
import CustomersPage from './pages/shared/CustomersPage';
import ExtinguishersPage from './pages/shared/ExtinguishersPage';
import InventoryPage from './pages/shared/InventoryPage';
import MaintenancePage from './pages/shared/MaintenancePage';
import EscalationsPage from './pages/shared/EscalationsPage';
import NotificationsPage from './pages/shared/NotificationsPage';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import ReportsPage from './pages/admin/ReportsPage';
import EmployeesPage from './pages/admin/EmployeesPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Employee
import EmployeeDashboard from './pages/employee/EmployeeDashboard';

// Customer
import CustomerDashboard from './pages/customer/CustomerDashboard';
import MyExtinguishers from './pages/customer/MyExtinguishers';
import CustomerMaintenance from './pages/customer/CustomerMaintenance';
import CustomerNotifications from './pages/customer/CustomerNotifications';
import Profile from './pages/customer/Profile';

const { ADMIN, EMPLOYEE, CUSTOMER } = ROLES;

export default function App() {
  return (
    <Routes>
      {/* Public — auth pages always render, even if a session exists. */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleRoute roles={[ADMIN]}>
              <DashboardLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="extinguishers" element={<ExtinguishersPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="maintenance" element={<MaintenancePage />} />
        <Route path="escalations" element={<EscalationsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
      </Route>

      {/* Employee */}
      <Route
        path="/employee"
        element={
          <ProtectedRoute>
            <RoleRoute roles={[EMPLOYEE]}>
              <DashboardLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<EmployeeDashboard />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="extinguishers" element={<ExtinguishersPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="maintenance" element={<MaintenancePage />} />
        <Route path="escalations" element={<EscalationsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Customer */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute>
            <RoleRoute roles={[CUSTOMER]}>
              <DashboardLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerDashboard />} />
        <Route path="extinguishers" element={<MyExtinguishers />} />
        <Route path="maintenance" element={<CustomerMaintenance />} />
        <Route path="notifications" element={<CustomerNotifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
