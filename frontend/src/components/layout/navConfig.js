import {
  LayoutDashboard,
  Users,
  Flame,
  Bell,
  Wrench,
  ShieldAlert,
  BarChart3,
  UserCog,
  ScrollText,
  CalendarCheck,
  UserCircle,
  Boxes,
} from 'lucide-react';

/** Sidebar navigation per role. */
export const NAV = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/extinguishers', label: 'Extinguishers', icon: Flame },
    { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
    { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
    { to: '/admin/escalations', label: 'Escalations', icon: ShieldAlert },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/employees', label: 'Users', icon: UserCog },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
  ],
  EMPLOYEE: [
    { to: '/employee', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/employee/customers', label: 'Customers', icon: Users },
    { to: '/employee/extinguishers', label: 'Extinguishers', icon: Flame },
    { to: '/employee/inventory', label: 'Inventory', icon: Boxes },
    { to: '/employee/maintenance', label: 'Inspections', icon: Wrench },
    { to: '/employee/escalations', label: 'Escalations', icon: ShieldAlert },
    { to: '/employee/notifications', label: 'Notifications', icon: Bell },
  ],
  CUSTOMER: [
    { to: '/customer', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/customer/extinguishers', label: 'My Extinguishers', icon: Flame },
    { to: '/customer/maintenance', label: 'Maintenance', icon: CalendarCheck },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/customer/profile', label: 'Profile', icon: UserCircle },
  ],
};
