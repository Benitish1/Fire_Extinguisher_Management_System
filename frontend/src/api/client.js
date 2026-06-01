import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const TOKEN_KEY = 'fems_access_token';
export const REFRESH_KEY = 'fems_refresh_token';

export const tokenStore = {
  get access() {
    return localStorage.getItem(TOKEN_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the access token to every request.
api.interceptors.request.use((config) => {
  const token = tokenStore.access;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Transparent refresh on 401, with a single-flight refresh promise.
let refreshing = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { response, config } = error;
    if (!response || response.status !== 401 || config._retried) {
      return Promise.reject(error);
    }
    // Don't try to refresh the refresh/login calls themselves.
    if (config.url?.includes('/auth/refresh') || config.url?.includes('/auth/login')) {
      tokenStore.clear();
      return Promise.reject(error);
    }

    try {
      config._retried = true;
      if (!refreshing) {
        const refreshToken = tokenStore.refresh;
        if (!refreshToken) throw new Error('No refresh token');
        refreshing = axios
          .post(`${API_URL}/api/v1/auth/refresh`, { refreshToken })
          .then((r) => {
            const data = r.data.data;
            tokenStore.set(data);
            return data.accessToken;
          })
          .finally(() => {
            refreshing = null;
          });
      }
      const newAccess = await refreshing;
      config.headers.Authorization = `Bearer ${newAccess}`;
      return api(config);
    } catch (err) {
      tokenStore.clear();
      // Hard redirect to login on unrecoverable auth failure.
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
      return Promise.reject(err);
    }
  }
);

/** Unwrap the FEMS envelope, returning the `data` field. */
export function unwrap(promise) {
  return promise.then((res) => res.data?.data);
}

export default api;
