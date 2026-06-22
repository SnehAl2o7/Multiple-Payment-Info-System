import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import Toast from '../common/Toast';
import Loader from '../common/Loader';
import { getMaskedDisplay, getPaymentTypeInfo } from '../../utils/maskData';
import { FiPlus, FiEdit2, FiTrash2, FiStar, FiAlertCircle } from 'react-icons/fi';

function Dashboard() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { toasts, showSuccess, showError, removeToast } = useToast();

  const fetchPayments = useCallback(async () => {
    try {
      const response = await api.get('/payments');
      setPayments(response.data.payments);
    } catch (error) {
      showError('Failed to load payment methods.');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) return;
    setActionLoading(id);
    try {
      await api.delete(`/payments/${id}`);
      showSuccess('Payment method deleted.');
      fetchPayments();
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to delete.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSetPrimary = async (id) => {
    setActionLoading(id);
    try {
      await api.patch(`/payments/${id}/primary`);
      showSuccess('Primary payment method updated.');
      fetchPayments();
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to set primary.');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <Loader fullPage text="Loading payment methods..." />;
  }

  return (
    <div className="dashboard fade-in">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Payment Methods</h1>
          <p className="dashboard-subtitle">
            {payments.length} method{payments.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        <Link to="/payment/add" className="btn btn-primary" style={{ width: 'auto' }}>
          <FiPlus /> Add Method
        </Link>
      </div>

      {payments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💳</div>
          <h2 className="empty-state-title">No payment methods yet</h2>
          <p className="empty-state-text">Add your first payment method to get started.</p>
          <Link to="/payment/add" className="btn btn-primary" style={{ width: 'auto', marginTop: '1rem' }}>
            <FiPlus /> Add Payment Method
          </Link>
        </div>
      ) : (
        <div className="payment-list">
          {payments.map((payment) => {
            const typeInfo = getPaymentTypeInfo(payment.paymentType);
            const maskedValue = getMaskedDisplay(payment);
            const isActionLoading = actionLoading === payment._id;

            return (
              <div key={payment._id} className={`payment-item ${payment.isPrimary ? 'payment-item-primary' : ''}`}>
                <div className="payment-item-left">
                  <span className="payment-item-icon">{typeInfo.icon}</span>
                  <div className="payment-item-info">
                    <div className="payment-item-type">
                      {typeInfo.label}
                      {payment.isPrimary && (
                        <span className="primary-badge">
                          <FiStar size={12} /> Primary
                        </span>
                      )}
                    </div>
                    <div className="payment-item-detail">
                      {payment.paymentType === 'Bank' && (
                        <span>{payment.bankName} · {maskedValue}</span>
                      )}
                      {payment.paymentType === 'Paytm' && (
                        <span>{maskedValue}</span>
                      )}
                      {payment.paymentType === 'UPI' && (
                        <span>{maskedValue}</span>
                      )}
                      {payment.paymentType === 'PayPal' && (
                        <span>{maskedValue}</span>
                      )}
                      {payment.paymentType === 'USDT' && (
                        <span>{payment.network} · {maskedValue}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="payment-item-actions">
                  {!payment.isPrimary && (
                    <button
                      className="action-btn action-btn-star"
                      onClick={() => handleSetPrimary(payment._id)}
                      disabled={isActionLoading}
                      title="Set as primary"
                    >
                      <FiStar />
                    </button>
                  )}
                  <Link
                    to={`/payment/edit/${payment._id}`}
                    state={{ payment }}
                    className="action-btn action-btn-edit"
                    title="Edit"
                  >
                    <FiEdit2 />
                  </Link>
                  <button
                    className="action-btn action-btn-delete"
                    onClick={() => handleDelete(payment._id)}
                    disabled={isActionLoading}
                    title="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default Dashboard;
