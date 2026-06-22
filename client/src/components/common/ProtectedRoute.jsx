/* ============================================================================
   PROTECTED ROUTE — AUTHENTICATION GUARD COMPONENT
   ============================================================================
   A wrapper component that protects routes from unauthorized access.
   Checks the user's authentication status before rendering child components.
   
   Behavior:
   1. While auth state is loading → show full-screen Loader (prevents flash)
   2. If not authenticated → redirect to /login
   3. If adminOnly=true and user is not admin → redirect to /dashboard
   4. If all checks pass → render the wrapped children
   
   Usage:
   <Route path="/dashboard" element={
     <ProtectedRoute>
       <UserDashboard />
     </ProtectedRoute>
   } />
   
   <Route path="/admin" element={
     <ProtectedRoute adminOnly>
       <AdminPage />
     </ProtectedRoute>
   } />
   ============================================================================ */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

/**
 * ProtectedRoute — Authentication and authorization guard.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Components to render if authorized
 * @param {boolean} props.adminOnly - If true, requires admin role in addition to auth
 * @returns {JSX.Element} - Children, Loader, or Navigate redirect
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  /* Destructure auth state from context.
     - user: null if not authenticated, object if authenticated
     - loading: true during initial localStorage check
     - isAdmin: true if user.role === 'admin' */
  const { user, loading, isAdmin } = useAuth();

  /* --------------------------------------------------------------------------
     Loading State
     During the initial mount, AuthContext checks localStorage for an
     existing session. While this check runs (loading=true), we show a
     full-screen loader to prevent a brief flash of the login page.
     
     Without this, users with valid sessions would momentarily see the
     login page before being redirected — a poor user experience.
     -------------------------------------------------------------------------- */
  if (loading) {
    return <Loader fullScreen text="Verifying session..." />;
  }

  /* --------------------------------------------------------------------------
     Authentication Check
     If no user object exists, the user is not authenticated.
     Redirect to /login so they can sign in.
     
     Using <Navigate> with replace=true prevents the protected route
     from appearing in the browser's history stack — pressing "Back"
     after logging in won't take the user back to the redirect.
     -------------------------------------------------------------------------- */
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  /* --------------------------------------------------------------------------
     Authorization Check (Admin Routes)
     For routes marked with adminOnly=true, verify the user has admin role.
     Non-admin users attempting to access admin routes are redirected to
     their regular dashboard instead of the login page.
     -------------------------------------------------------------------------- */
  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  /* --------------------------------------------------------------------------
     Authorized — Render Children
     All checks passed: user is authenticated (and admin if required).
     Render the wrapped route components.
     -------------------------------------------------------------------------- */
  return children;
};

export default ProtectedRoute;
