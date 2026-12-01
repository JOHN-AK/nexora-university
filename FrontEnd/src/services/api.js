import axios from 'axios';

/**
 * API Client configuration with In-Memory Access Token,
 * Single-flight deduplicated refresh mechanism, and BroadcastChannel multi-tab synchronization.
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

// In-memory access token storage (Closure variable)
let memoryAccessToken = null;

// Single-flight refresh promise to prevent duplicate concurrent refresh requests
let refreshPromise = null;

export const setMemoryAccessToken = (token) => {
  memoryAccessToken = token;
};

export const getMemoryAccessToken = () => {
  return memoryAccessToken;
};

export const clearMemoryAccessToken = () => {
  memoryAccessToken = null;
};

/**
 * Shared single-flight refresh helper
 */
export const performTokenRefresh = async () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const { accessToken } = response.data.data;
      memoryAccessToken = accessToken;
      if (authChannel) {
        authChannel.postMessage({ type: 'REFRESH_SUCCESS', accessToken });
      }
      return accessToken;
    } catch (error) {
      clearMemoryAccessToken();
      if (authChannel) {
        authChannel.postMessage({ type: 'LOGOUT' });
      }
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-CCMS-Client': 'web',
  },
});

// BroadcastChannel for multi-tab synchronization
const authChannel = typeof window !== 'undefined' ? new BroadcastChannel('ccms_auth_sync') : null;

if (authChannel) {
  authChannel.onmessage = (event) => {
    if (event.data.type === 'REFRESH_SUCCESS') {
      memoryAccessToken = event.data.accessToken;
    } else if (event.data.type === 'LOGOUT') {
      memoryAccessToken = null;
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
  };
}

// Request interceptor to attach access token from memory
api.interceptors.request.use(
  (config) => {
    if (memoryAccessToken) {
      config.headers.Authorization = `Bearer ${memoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with single-flight refresh deduplication and token rotation
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Do NOT attempt token refresh if the failing request is an auth endpoint (/auth/login, /auth/refresh, etc.)
    const isAuthEndpoint = originalRequest.url && originalRequest.url.includes('/auth/');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      try {
        const accessToken = await performTokenRefresh();
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
