import api, { unwrap } from './client';

/* ── Auth ── */
export const authApi = {
  register: (body) => unwrap(api.post('/auth/register', body)),
  verifyOtp: (body) => unwrap(api.post('/auth/verify-otp', body)),
  resendOtp: (body) => unwrap(api.post('/auth/resend-otp', body)),
  login: (body) => unwrap(api.post('/auth/login', body)),
  refresh: (body) => unwrap(api.post('/auth/refresh', body)),
  logout: (refreshToken) => unwrap(api.post('/auth/logout', { refreshToken })),
  forgotPassword: (body) => unwrap(api.post('/auth/forgot-password', body)),
  resetPassword: (body) => unwrap(api.post('/auth/reset-password', body)),
  me: () => unwrap(api.get('/auth/me')),
};

/* ── Users (admin) ── */
export const usersApi = {
  list: (params) => api.get('/users', { params }).then((r) => r.data),
  get: (id) => unwrap(api.get(`/users/${id}`)),
  createStaff: (body) => unwrap(api.post('/users', body)),
  setActive: (id, isActive) => unwrap(api.patch(`/users/${id}/active`, { isActive })),
  changeRole: (id, role) => unwrap(api.patch(`/users/${id}/role`, { role })),
  auditLogs: (params) => api.get('/users/audit-logs', { params }).then((r) => r.data),
};

/* ── Customers ── */
export const customersApi = {
  list: (params) => api.get('/customers', { params }).then((r) => r.data),
  get: (id) => unwrap(api.get(`/customers/${id}`)),
  mine: () => unwrap(api.get('/customers/me/profile')),
  create: (body) => unwrap(api.post('/customers', body)),
  update: (id, body) => unwrap(api.put(`/customers/${id}`, body)),
  remove: (id) => unwrap(api.delete(`/customers/${id}`)),
  restore: (id) => unwrap(api.post(`/customers/${id}/restore`)),
  history: (id) => unwrap(api.get(`/customers/${id}/history`)),
  addNote: (id, note) => unwrap(api.post(`/customers/${id}/notes`, { note })),
};

/* ── Extinguishers ── */
export const extinguishersApi = {
  list: (params) => api.get('/extinguishers', { params }).then((r) => r.data),
  get: (id) => unwrap(api.get(`/extinguishers/${id}`)),
  byCustomer: (customerId) => unwrap(api.get(`/extinguishers/customer/${customerId}`)),
  summary: () => unwrap(api.get('/extinguishers/summary')),
  create: (body) => unwrap(api.post('/extinguishers', body)),
  update: (id, body) => unwrap(api.put(`/extinguishers/${id}`, body)),
  changeStatus: (id, status, notes) => unwrap(api.patch(`/extinguishers/${id}/status`, { status, notes })),
  recordInspection: (id, body) => unwrap(api.post(`/extinguishers/${id}/inspections`, body)),
};

/* ── Inventory / stock ── */
export const inventoryApi = {
  list: (params) => api.get('/extinguishers/inventory', { params }).then((r) => r.data),
  create: (body) => unwrap(api.post('/extinguishers/inventory', body)),
  update: (id, body) => unwrap(api.put(`/extinguishers/inventory/${id}`, body)),
};

/* ── Notifications ── */
export const notificationsApi = {
  mine: (params) => api.get('/notifications/me', { params }).then((r) => r.data),
  unreadCount: () => unwrap(api.get('/notifications/me/unread-count')),
  markRead: (id) => unwrap(api.patch(`/notifications/${id}/read`)),
  markAllRead: () => unwrap(api.patch('/notifications/me/read-all')),
  send: (body) => unwrap(api.post('/notifications', body)),
  listAll: (params) => api.get('/notifications', { params }).then((r) => r.data),
  stats: () => unwrap(api.get('/notifications/stats')),
  triggerReminders: () => unwrap(api.post('/notifications/trigger-reminders')),
};

/* ── Maintenance ── */
export const maintenanceApi = {
  createRequest: (body) => unwrap(api.post('/maintenance/requests', body)),
  listRequests: (params) => api.get('/maintenance/requests', { params }).then((r) => r.data),
  updateRequestStatus: (id, status) => unwrap(api.patch(`/maintenance/requests/${id}/status`, { status })),
  schedule: (body) => unwrap(api.post('/maintenance/records', body)),
  listRecords: (params) => api.get('/maintenance/records', { params }).then((r) => r.data),
  getRecord: (id) => unwrap(api.get(`/maintenance/records/${id}`)),
  updateRecord: (id, body) => unwrap(api.put(`/maintenance/records/${id}`, body)),
  complete: (id, body) => unwrap(api.post(`/maintenance/records/${id}/complete`, body)),
  confirm: (id) => unwrap(api.post(`/maintenance/records/${id}/confirm`)),
  history: (extinguisherId) => unwrap(api.get(`/maintenance/records/history/${extinguisherId}`)),
};

/* ── Escalations ── */
export const escalationsApi = {
  list: (params) => api.get('/escalations', { params }).then((r) => r.data),
  stats: () => unwrap(api.get('/escalations/stats')),
  get: (id) => unwrap(api.get(`/escalations/${id}`)),
  scan: () => unwrap(api.post('/escalations/scan')),
  create: (body) => unwrap(api.post('/escalations', body)),
  generateReport: (id) => unwrap(api.post(`/escalations/${id}/police-report`)),
  updateStatus: (id, status, note) => unwrap(api.patch(`/escalations/${id}/status`, { status, note })),
  addNote: (id, note) => unwrap(api.post(`/escalations/${id}/notes`, { note })),
};

/* ── Reports ── */
export const reportsApi = {
  dashboard: () => unwrap(api.get('/reports/dashboard')),
};
