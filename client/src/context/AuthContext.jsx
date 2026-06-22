/* ============================================================================
   AUTH CONTEXT — GLOBAL AUTHENTICATION STATE MANAGEMENT
   ============================================================================
   Provides centralized authentication state (user, token, loading) and
   auth operations (login, register, logout) to all components via React
   Context. This eliminates prop-drilling of auth data through the tree.
   
   Architecture:
   - AuthContext: The React context object
   - AuthProvider: Wraps the app, manages state, provides context value
   - useAuth: Custom hook for consuming auth context in any component
   
   State Flow:
   1. On mount → check localStorage for existing session
   2. Login/Register → call API, store token+user, update state
   3. Logout → clear everything, reset state
   4. Token expiry → axios interceptor handles 401 (see axios.js)
   
   Persistence:
   - JWT token stored in localStorage for session persistence across refreshes
   - User object stored in localStorage for immediate UI rendering on load
   ============================================================================ */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

/* --------------------------------------------------------------------------
   Create Auth Context
   The context object that will hold our auth state and operations.
   Default value is undefined — consumers MUST be wrapped in AuthProvider.
   -------------------------------------------------------------------------- */
const AuthContext = createContext(undefined);

/* --------------------------------------------------------------------------
   Auth Provider Component
   Wraps the application and provides authentication state + operations
   to all child components. Should be placed near the top of the component
   tree (typically wrapping <App />).
   
   Props:
   - children: React child components that will have access to auth context
   -------------------------------------------------------------------------- */
export const AuthProvider = ({ children }) => {
  /* --- State ---
     user: The authenticated user object { id, username, email, role } or null
     token: The JWT token string or null
     loading: True while checking localStorage on initial mount (prevents flash) */
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  /* --------------------------------------------------------------------------
     Initialize Auth State on Mount
     Check localStorage for an existing session. If token and user data exist,
     restore the session without requiring a fresh login.
     
     The loading state prevents the app from briefly showing the login page
     before the localStorage check completes (prevents "flash of auth").
     -------------------------------------------------------------------------- */
  useEffect(() => {
    try {
      /* Retrieve stored auth data from localStorage */
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      /* Only restore session if BOTH token and user exist.
         If either is missing, the session is considered invalid. */
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      /* If localStorage data is corrupted (e.g., invalid JSON), clear it.
         This handles edge cases where user data was manually tampered with. */
      console.error('Failed to restore auth session:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      /* Always set loading to false after check completes, regardless
         of whether a valid session was found or not. */
      setLoading(false);
    }
  }, []);

  /* --------------------------------------------------------------------------
     Login Function
     Authenticates a user with email and password via the backend API.
     On success: stores JWT token and user data in both state and localStorage.
     
     Parameters:
     - email: User's email address
     - password: User's password (sent securely over HTTPS in production)
     
     Returns: The user object on success
     Throws: Error with message from API on failure
     -------------------------------------------------------------------------- */
  const login = useCallback(async (email, password) => {
    try {
      /* POST credentials to the login endpoint.
         The backend validates credentials and returns a JWT + user object. */
      const { data } = await api.post('/auth/login', { email, password });

      /* Extract token and user from the API response.
         API returns: { token: "jwt...", user: { id, username, email, role } } */
      const { token: newToken, user: userData } = data;

      /* Persist to localStorage for session survival across page refreshes.
         Token is stored as a plain string; user is serialized to JSON. */
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));

      /* Update React state to trigger re-renders across the app.
         Components using useAuth() will immediately reflect the login. */
      setToken(newToken);
      setUser(userData);

      /* Return user data so the calling component can use it
         (e.g., to redirect admin users to the admin dashboard). */
      return userData;
    } catch (error) {
      /* Extract meaningful error message from the API response.
         If no specific message is available, provide a generic fallback. */
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Login failed. Please check your credentials.';
      throw new Error(message);
    }
  }, []);

  /* --------------------------------------------------------------------------
     Register Function
     Creates a new user account and automatically logs them in on success.
     
     Parameters:
     - username: Desired username (min 3 characters)
     - email: Valid email address
     - password: Password (min 6 characters typically)
     
     Returns: The created user object
     Throws: Error with message from API on failure (e.g., email already exists)
     -------------------------------------------------------------------------- */
  const register = useCallback(async (username, email, password) => {
    try {
      /* POST registration data to create a new account.
         The backend hashes the password and creates the user record. */
      const { data } = await api.post('/auth/register', {
        username,
        email,
        password,
      });

      /* Auto-login after successful registration — same flow as login.
         The API returns a JWT token immediately, so no second request needed. */
      const { token: newToken, user: userData } = data;

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));

      setToken(newToken);
      setUser(userData);

      return userData;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Registration failed. Please try again.';
      throw new Error(message);
    }
  }, []);

  /* --------------------------------------------------------------------------
     Logout Function
     Clears all authentication state and localStorage data.
     After calling this, the user is considered unauthenticated and will be
     redirected to /login by the ProtectedRoute component.
     -------------------------------------------------------------------------- */
  const logout = useCallback(() => {
    /* Remove persisted auth data from localStorage */
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    /* Reset React state — triggers re-renders that hide authenticated content */
    setUser(null);
    setToken(null);
  }, []);

  /* --------------------------------------------------------------------------
     Computed Values
     isAdmin: Derived from the user's role. Used by ProtectedRoute and UI
     elements to conditionally show admin-only content.
     -------------------------------------------------------------------------- */
  const isAdmin = user?.role === 'admin';

  /* --------------------------------------------------------------------------
     Context Value
     All values and functions provided to consuming components.
     Includes both state (user, token, loading, isAdmin) and operations
     (login, register, logout).
     -------------------------------------------------------------------------- */
  const contextValue = {
    user,       /* Current user object or null */
    token,      /* Current JWT token or null */
    loading,    /* True during initial localStorage check */
    login,      /* Async function to authenticate */
    register,   /* Async function to create account + login */
    logout,     /* Function to clear session */
    isAdmin,    /* Boolean: true if user.role === 'admin' */
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/* --------------------------------------------------------------------------
   useAuth Custom Hook
   Convenience hook for consuming the auth context.
   Includes a safety check to ensure it's used within an AuthProvider.
   
   Usage:
   const { user, login, logout, isAdmin } = useAuth();
   -------------------------------------------------------------------------- */
export const useAuth = () => {
  const context = useContext(AuthContext);

  /* Throw a helpful error if useAuth is called outside of AuthProvider.
     This catches configuration mistakes early during development. */
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default AuthContext;
