/* ============================================================================
   AXIOS INSTANCE — API CLIENT CONFIGURATION
   ============================================================================
   Creates and exports a pre-configured axios instance for all API calls.
   
   Features:
   - Base URL pointing to the backend API server
   - Automatic JWT token injection on every request via interceptor
   - Automatic 401 (Unauthorized) handling — clears auth and redirects
   - Configurable timeout to prevent hanging requests
   
   Usage:
   import api from './api/axios';
   const { data } = await api.get('/payments');
   const { data } = await api.post('/auth/login', { email, password });
   ============================================================================ */

import axios from 'axios';

/* --------------------------------------------------------------------------
   Create Axios Instance
   baseURL: All relative paths (e.g., '/payments') will resolve to this base.
   timeout: 10 seconds — prevents indefinite request hanging on slow connections.
   headers: Default JSON content type for all requests.
   -------------------------------------------------------------------------- */
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* --------------------------------------------------------------------------
   Request Interceptor — Automatic Token Injection
   Runs before every outgoing request. Checks localStorage for a saved JWT
   token and attaches it as a Bearer token in the Authorization header.
   
   This eliminates the need to manually pass tokens in every API call —
   once the user logs in and the token is stored, all subsequent requests
   are automatically authenticated.
   -------------------------------------------------------------------------- */
api.interceptors.request.use(
  (config) => {
    /* Retrieve the JWT token from localStorage (set during login/register) */
    const token = localStorage.getItem('token');

    /* If a token exists, attach it to the Authorization header.
       The 'Bearer' prefix is the standard format for JWT authentication. */
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    /* If the request configuration itself fails (rare), reject immediately */
    return Promise.reject(error);
  }
);

/* --------------------------------------------------------------------------
   Response Interceptor — Automatic 401 Handling
   Runs after every response is received. If the server returns a 401
   (Unauthorized) status, it means the token is invalid or expired.
   
   When this happens:
   1. Clear all auth data from localStorage (token is no longer valid)
   2. Redirect to /login so the user can re-authenticate
   3. This prevents the user from being stuck on a page with an invalid session
   
   All other errors are passed through to the calling code for specific handling.
   -------------------------------------------------------------------------- */
api.interceptors.response.use(
  (response) => {
    /* Successful response (2xx) — pass through unchanged */
    return response;
  },
  (error) => {
    /* Check if the error is a 401 Unauthorized response */
    if (error.response && error.response.status === 401) {
      /* Clear all stored authentication data — session is invalid */
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      /* Redirect to login page only if we're not already there.
         This prevents an infinite redirect loop if the login endpoint
         itself returns a 401 (e.g., wrong credentials). */
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    /* Pass the error through so individual components can handle it
       (e.g., displaying specific error messages to the user) */
    return Promise.reject(error);
  }
);

/* --------------------------------------------------------------------------
   Export the configured instance as the default export.
   All components import this single instance to ensure consistent
   configuration and interceptor behavior across the entire app.
   -------------------------------------------------------------------------- */
export default api;
