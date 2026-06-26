import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiShield, FiLogOut, FiUser, FiUsers } from 'react-icons/fi';
import styles from './Navbar.module.css';

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContent}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>
            <FiShield />
          </span>
          <span>PayFlow</span>
        </Link>

        {isAuthenticated ? (
          <div className={styles.userSection}>
            <div className={styles.userInfo}>
              <span className={styles.userIcon}><FiUser /></span>
              <span className={styles.username}>{user?.username || 'User'}</span>
            </div>
            {user?.role === 'admin' && (
              <span className={styles.adminBadge}>
                <span className={styles.adminBadgeIcon}><FiShield /></span>
                Admin
              </span>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className={styles.adminLink}>
                <FiUsers size={14} />
                <span>Admin Panel</span>
              </Link>
            )}
            <button onClick={logout} className={styles.logoutBtn}>
              <span className={styles.logoutIcon}><FiLogOut /></span>
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className={styles.authLinks}>
            <Link to="/login" className={styles.authLink}>Login</Link>
            <Link to="/register" className={`${styles.authLink} ${styles.authLinkPrimary}`}>Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
