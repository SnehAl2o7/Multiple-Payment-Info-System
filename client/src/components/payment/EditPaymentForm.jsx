import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import Toast from '../common/Toast';
import Loader from '../common/Loader';
import { getPaymentTypeInfo } from '../../utils/maskData';
import { FiArrowLeft, FiSave, FiStar } from 'react-icons/fi';

const FIELD_CONFIG = {
  Bank: [
    { name: 'accountNumber', label: 'Account Number', type: 'text', placeholder: 'Enter account number', required: true },
    { name: 'accountHolderName', label: 'Account Holder Name', type: 'text', placeholder: 'Full name on account', required: true },
    { name: 'bankName', label: 'Bank Name', type: 'text', placeholder: 'e.g. State Bank of India', required: true },
    { name: 'ifscCode', label: 'IFSC Code', type: 'text', placeholder: 'e.g. SBIN0001234', required: true, transform: 'uppercase' },
    { name: 'branchName', label: 'Branch Name', type: 'text', placeholder: 'e.g. Main Branch', required: true },
  ],
  Paytm: [
    { name: 'paytmNumber', label: 'Paytm Number', type: 'tel', placeholder: 'Enter Paytm registered number', required: true },
  ],
  UPI: [
    { name: 'upiId', label: 'UPI ID', type: 'text', placeholder: 'e.g. username@upi', required: true },
  ],
  PayPal: [
    { name: 'paypalEmail', label: 'PayPal Email', type: 'email', placeholder: 'your.email@example.com', required: true },
  ],
  USDT: [
    { name: 'usdtAddress', label: 'USDT Wallet Address', type: 'text', placeholder: 'Enter wallet address', required: true },
    { name: 'network', label: 'Network', type: 'select', options: ['TRC20', 'ERC20'], required: true },
  ],
};

function EditPaymentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, showSuccess, showError, removeToast } = useToast();

  const [payment, setPayment] = useState(location.state?.payment || null);
  const [loading, setLoading] = useState(!payment);
  const [formData, setFormData] = useState({});
  const [isPrimary, setIsPrimary] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch payment if not passed via route state
  useEffect(() => {
    if (payment) {
      initForm(payment);
      return;
    }

    const fetchPayment = async () => {
      try {
        const response = await api.get('/payments');
        const found = response.data.payments.find((p) => p._id === id);
        if (found) {
          setPayment(found);
          initForm(found);
        } else {
          showError('Payment method not found.');
          navigate('/dashboard');
        }
      } catch (error) {
        showError('Failed to load payment method.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchPayment();
  }, [id]);

  const initForm = (p) => {
    const fields = FIELD_CONFIG[p.paymentType];
    if (!fields) return;
    const values = {};
    fields.forEach((f) => {
      values[f.name] = p[f.name] || '';
    });
    setFormData(values);
    setIsPrimary(p.isPrimary || false);
    setLoading(false);
  };

  if (loading) {
    return <Loader fullPage text="Loading..." />;
  }

  if (!payment) return null;

  const fields = FIELD_CONFIG[payment.paymentType];
  const typeInfo = getPaymentTypeInfo(payment.paymentType);

  const handleChange = (name, value, transform) => {
    const finalValue = transform === 'uppercase' ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    fields.forEach((f) => {
      if (f.required && !formData[f.name]?.toString().trim()) {
        newErrors[f.name] = `${f.label} is required`;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await api.put(`/payments/${id}`, {
        isPrimary,
        ...formData,
      });
      showSuccess('Payment method updated successfully!');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update payment method.';
      const errs = error.response?.data?.errors;
      if (errs && Array.isArray(errs)) {
        showError(errs.join(', '));
      } else {
        showError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="card" style={{ maxWidth: '520px' }}>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/dashboard')}
          style={{ width: 'auto', marginBottom: '1.5rem' }}
        >
          <FiArrowLeft /> Back to Dashboard
        </button>

        <div className="card-header">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{typeInfo.icon}</div>
          <h1 className="card-title">Edit {typeInfo.label}</h1>
          <p className="card-subtitle">Update your {typeInfo.label.toLowerCase()} details</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {fields.map((field) => (
            <div key={field.name} className="form-group">
              <label htmlFor={`ef-${field.name}`} className="form-label">
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  id={`ef-${field.name}`}
                  className="form-input"
                  value={formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  disabled={isSubmitting}
                >
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  id={`ef-${field.name}`}
                  type={field.type}
                  className="form-input"
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value, field.transform)}
                  disabled={isSubmitting}
                />
              )}
              {errors[field.name] && <p className="form-error">{errors[field.name]}</p>}
            </div>
          ))}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                disabled={isSubmitting}
              />
              <FiStar size={14} style={{ color: isPrimary ? 'var(--accent)' : 'var(--text-muted)' }} />
              <span>Set as primary payment method</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader size="small" text="" />
            ) : (
              <><FiSave /> Update Payment Method</>
            )}
          </button>
        </form>
      </div>

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default EditPaymentForm;
