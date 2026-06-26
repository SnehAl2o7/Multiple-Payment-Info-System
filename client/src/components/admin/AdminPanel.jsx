import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import Toast from '../common/Toast';
import Loader from '../common/Loader';
import { getPaymentTypeInfo } from '../../utils/maskData';
import {
  FiSearch,
  FiFilter,
  FiX,
  FiUsers,
  FiChevronLeft,
  FiChevronRight,
  FiStar,
  FiArrowLeft,
} from 'react-icons/fi';

const PAYMENT_TYPES = ['', 'Bank', 'Paytm', 'UPI', 'PayPal', 'USDT'];

const INITIAL_FILTERS = {
  username: '',
  paymentType: '',
  bankName: '',
  ifscCode: '',
  paytmNumber: '',
  upiId: '',
  paypalEmail: '',
  usdtAddress: '',
};

function AdminPanel() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const { toasts, showError, removeToast } = useToast();

  const hasActiveFilters = Object.values(appliedFilters).some((v) => v.trim() !== '');

  const fetchPayments = useCallback(
    async (page = 1, currentFilters = appliedFilters) => {
      setLoading(true);
      try {
        const hasFilters = Object.values(currentFilters).some((v) => v.trim() !== '');

        let response;
        if (hasFilters) {
          const params = new URLSearchParams();
          params.set('page', page);
          params.set('limit', '15');
          for (const [key, value] of Object.entries(currentFilters)) {
            if (value.trim()) {
              params.set(key, value.trim());
            }
          }
          response = await api.get(`/admin/payments/filter?${params.toString()}`);
        } else {
          response = await api.get(`/admin/payments?page=${page}&limit=15`);
        }

        setPayments(response.data.payments);
        setCurrentPage(response.data.currentPage);
        setTotalPages(response.data.totalPages);
        setTotalCount(response.data.totalCount);
      } catch (error) {
        showError(error.response?.data?.message || 'Failed to load payments.');
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, showError]
  );

  useEffect(() => {
    fetchPayments(1, appliedFilters);
  }, [appliedFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters({ ...filters });
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    fetchPayments(page, appliedFilters);
  };

  /* Render the detail line for a payment based on its type */
  const renderPaymentDetail = (payment) => {
    switch (payment.paymentType) {
      case 'Bank':
        return (
          <>
            <span className="admin-detail-label">Bank:</span> {payment.bankName} ·{' '}
            <span className="admin-detail-label">A/C:</span> {payment.accountNumber} ·{' '}
            <span className="admin-detail-label">IFSC:</span> {payment.ifscCode} ·{' '}
            <span className="admin-detail-label">Holder:</span> {payment.accountHolderName} ·{' '}
            <span className="admin-detail-label">Branch:</span> {payment.branchName}
          </>
        );
      case 'Paytm':
        return (
          <>
            <span className="admin-detail-label">Number:</span> {payment.paytmNumber}
          </>
        );
      case 'UPI':
        return (
          <>
            <span className="admin-detail-label">UPI ID:</span> {payment.upiId}
          </>
        );
      case 'PayPal':
        return (
          <>
            <span className="admin-detail-label">Email:</span> {payment.paypalEmail}
          </>
        );
      case 'USDT':
        return (
          <>
            <span className="admin-detail-label">Address:</span> {payment.usdtAddress} ·{' '}
            <span className="admin-detail-label">Network:</span> {payment.network}
          </>
        );
      default:
        return null;
    }
  };

  /* Dynamic filter fields that appear depending on selected payment type */
  const renderTypeSpecificFilters = () => {
    const type = filters.paymentType;
    switch (type) {
      case 'Bank':
        return (
          <>
            <div className="admin-filter-field">
              <label className="form-label">Bank Name</label>
              <input
                className="form-input"
                placeholder="e.g. State Bank"
                value={filters.bankName}
                onChange={(e) => handleFilterChange('bankName', e.target.value)}
              />
            </div>
            <div className="admin-filter-field">
              <label className="form-label">IFSC Code</label>
              <input
                className="form-input"
                placeholder="e.g. SBIN001"
                value={filters.ifscCode}
                onChange={(e) => handleFilterChange('ifscCode', e.target.value)}
              />
            </div>
          </>
        );
      case 'Paytm':
        return (
          <div className="admin-filter-field">
            <label className="form-label">Paytm Number</label>
            <input
              className="form-input"
              placeholder="e.g. 9876543210"
              value={filters.paytmNumber}
              onChange={(e) => handleFilterChange('paytmNumber', e.target.value)}
            />
          </div>
        );
      case 'UPI':
        return (
          <div className="admin-filter-field">
            <label className="form-label">UPI ID</label>
            <input
              className="form-input"
              placeholder="e.g. user@upi"
              value={filters.upiId}
              onChange={(e) => handleFilterChange('upiId', e.target.value)}
            />
          </div>
        );
      case 'PayPal':
        return (
          <div className="admin-filter-field">
            <label className="form-label">PayPal Email</label>
            <input
              className="form-input"
              placeholder="e.g. user@mail.com"
              value={filters.paypalEmail}
              onChange={(e) => handleFilterChange('paypalEmail', e.target.value)}
            />
          </div>
        );
      case 'USDT':
        return (
          <div className="admin-filter-field">
            <label className="form-label">USDT Address</label>
            <input
              className="form-input"
              placeholder="e.g. TXyz..."
              value={filters.usdtAddress}
              onChange={(e) => handleFilterChange('usdtAddress', e.target.value)}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="admin-panel fade-in">
      {/* Header */}
      <div className="admin-header">
        <div>
          <Link to="/dashboard" className="btn btn-secondary" style={{ width: 'auto', marginBottom: '1rem' }}>
            <FiArrowLeft /> Back to Dashboard
          </Link>
          <h1 className="dashboard-title">
            <FiUsers style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Admin Panel
          </h1>
          <p className="dashboard-subtitle">
            View & search all users' payment information · {totalCount} total record{totalCount !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          className={`btn ${showFilters ? 'btn-primary' : 'btn-secondary'}`}
          style={{ width: 'auto' }}
          onClick={() => setShowFilters(!showFilters)}
        >
          <FiFilter /> {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Active filter tags */}
      {hasActiveFilters && (
        <div className="admin-active-filters">
          <span className="admin-active-filters-label">Active filters:</span>
          {Object.entries(appliedFilters).map(([key, value]) =>
            value.trim() ? (
              <span key={key} className="admin-filter-tag">
                {key}: {value}
                <button
                  className="admin-filter-tag-remove"
                  onClick={() => {
                    const updated = { ...appliedFilters, [key]: '' };
                    setFilters(updated);
                    setAppliedFilters(updated);
                    setCurrentPage(1);
                  }}
                >
                  <FiX size={12} />
                </button>
              </span>
            ) : null
          )}
          <button className="admin-clear-all-btn" onClick={clearFilters}>
            Clear All
          </button>
        </div>
      )}

      {/* Filter Panel */}
      {showFilters && (
        <form className="admin-filter-panel" onSubmit={applyFilters}>
          <div className="admin-filter-grid">
            {/* Username — always visible */}
            <div className="admin-filter-field">
              <label className="form-label">Username</label>
              <input
                className="form-input"
                placeholder="Search by username"
                value={filters.username}
                onChange={(e) => handleFilterChange('username', e.target.value)}
              />
            </div>

            {/* Payment Type selector */}
            <div className="admin-filter-field">
              <label className="form-label">Payment Type</label>
              <select
                className="form-input"
                value={filters.paymentType}
                onChange={(e) => handleFilterChange('paymentType', e.target.value)}
              >
                {PAYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type || 'All Types'}
                  </option>
                ))}
              </select>
            </div>

            {/* Type-specific filter fields */}
            {renderTypeSpecificFilters()}
          </div>

          <div className="admin-filter-actions">
            <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>
              <FiSearch /> Search
            </button>
            <button type="button" className="btn btn-secondary" style={{ width: 'auto' }} onClick={clearFilters}>
              <FiX /> Clear
            </button>
          </div>
        </form>
      )}

      {/* Results */}
      {loading ? (
        <Loader fullPage text="Loading payments..." />
      ) : payments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h2 className="empty-state-title">No payment records found</h2>
          <p className="empty-state-text">
            {hasActiveFilters
              ? 'Try adjusting your search filters.'
              : 'No users have added payment methods yet.'}
          </p>
        </div>
      ) : (
        <>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Type</th>
                  <th>Payment Details</th>
                  <th>Primary</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const typeInfo = getPaymentTypeInfo(payment.paymentType);
                  return (
                    <tr key={payment._id}>
                      <td>
                        <div className="admin-user-cell">
                          <span className="admin-user-name">
                            {payment.user?.username || '—'}
                          </span>
                          <span className="admin-user-email">
                            {payment.user?.email || ''}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="admin-type-badge">
                          <span>{typeInfo.icon}</span> {typeInfo.label}
                        </span>
                      </td>
                      <td>
                        <div className="admin-detail-cell">
                          {renderPaymentDetail(payment)}
                        </div>
                      </td>
                      <td>
                        {payment.isPrimary ? (
                          <span className="primary-badge">
                            <FiStar size={12} /> Primary
                          </span>
                        ) : (
                          <span className="admin-not-primary">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                className="btn btn-secondary admin-page-btn"
                disabled={currentPage <= 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                <FiChevronLeft />
              </button>
              <span className="admin-page-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                className="btn btn-secondary admin-page-btn"
                disabled={currentPage >= totalPages}
                onClick={() => goToPage(currentPage + 1)}
              >
                <FiChevronRight />
              </button>
            </div>
          )}
        </>
      )}

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default AdminPanel;
