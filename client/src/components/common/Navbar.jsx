/* ============================================================================
   NAVBAR COMPONENT — APPLICATION NAVIGATION BAR
   ============================================================================
   Sticky top navigation bar with glassmorphism effect that provides:
   - Brand identity (PayVault logo + name)
   - User authentication status display
   - Admin role indicator badge
   - Logout functionality
   - Login/Register links for unauthenticated users
   
   Behavior:
   - Authenticated: Shows username, role badge (if admin), logout button
   - Unauthenticated: Shows Login and Register navigation links
   - Admin users: Additional admin badge with shield icon
   
   The Navbar is rendered on ALL pages (auth and non-auth) to provide
   consistent navigation and branding throughout the application.
   ============================================================================ */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';
import {
  IoWallet,        /* App logo icon — represents payment/wallet theme */
  IoLogOut,        /* Logout button icon */
  IoShield,        /* Admin role badge icon */
  IoPerson,        /* User avatar/identifier icon */
} from 'react-icons/io5';

/**
 * Navbar — Sticky navigation bar component.
 * Automatically adapts content based on authentication state.
 *
 * No props required — reads auth state from AuthContext.
 */
const Navbar = () => {
  /* Get auth state and operations from context.
     - user: current user object (null if not logged in)
     - logout: function to clear session
     - isAdmin: boolean for admin role check */
  const { user, logout, isAdmin } = useAuth();

  /* useNavigate hook for programmatic navigation after logout */
  const navigate = useNavigate();

  /* --------------------------------------------------------------------------
     handleLogout — Clears session and redirects to login page.
     Called when the user clicks the Logout button.
     -------------------------------------------------------------------------- */
  const handleLogout = () => {
    logout();              /* Clear auth state and localStorage */
    navigate('/login');    /* Redirect to login page */
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContent}>
        {/* ================================================================
            Left Side — App Logo & Brand Name
            Links back to the appropriate dashboard based on auth status.
            ================================================================ */}
        <Link to={user ? (isAdmin ? '/admin' : '/dashboard') : '/login'} className={styles.logo}>
          <span className={styles.logoIcon}>
            <IoWallet />
          </span>
          PayVault
        </Link>

        {/* ================================================================
            Right Side — User Section or Auth Links
            Conditionally renders based on authentication state.
            ================================================================ */}
        {user ? (
          /* --- Authenticated State ---
             Shows: User icon + username | Admin badge (if admin) | Logout button */
          <div className={styles.userSection}>
            {/* User identifier — icon + username display */}
            <div className={styles.userInfo}>
              <span className={styles.userIcon}>
                <IoPerson />
              </span>
              <span className={styles.username}>{user.username}</span>
            </div>

            {/* Admin Role Badge — Only rendered for admin users.
                Visual indicator using a gradient pill with shield icon. */}
            {isAdmin && (
              <span className={styles.adminBadge}>
                <span className={styles.adminBadgeIcon}>
                  <IoShield />
                </span>
                Admin
              </span>
            )}

            {/* Logout Button — Ends session and redirects to login.
                Uses red hover state to indicate its destructive nature. */}
            <button
              className={styles.logoutBtn}
              onClick={handleLogout}
              aria-label="Log out"
            >
              <span className={styles.logoutIcon}>
                <IoLogOut />
              </span>
              Logout
            </button>
          </div>
        ) : (
          /* --- Unauthenticated State ---
             Shows: Login link + Register button for new user acquisition */
          <div className={styles.authLinks}>
            <Link to="/login" className={styles.authLink}>
              Login
            </Link>
            <Link to="/register" className={`${styles.authLink} ${styles.authLinkPrimary}`}>
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
