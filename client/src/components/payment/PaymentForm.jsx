import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

function PaymentForm() {
  const { type } = useParams();
  const navigate = useNavigate();
  const { toasts, showSuccess, showError, removeToast } = useToast();

  const fields = FIELD_CONFIG[type];
  const typeInfo = getPaymentTypeInfo(type);

  const initialValues = {};
  if (fields) {
    fields.forEach((f) => {
      initialValues[f.name] = f.type === 'select' ? f.options[0] : '';
    });
  }

  const [formData, setFormData] = useState(initialValues);
  const [isPrimary, setIsPrimary] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!fields) {
    return (
      <div className="card fade-in">
        <div className="card-header">
          <h1 className="card-title">Invalid Payment Type</h1>
          <p className="card-subtitle">The payment type "{type}" is not supported.</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/payment/add')}>
          <FiArrowLeft /> Go Back
        </button>
      </div>
    );
  }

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
      if (f.required && !formData[f.name]?.trim()) {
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
      await api.post('/payments', {
        paymentType: type,
        isPrimary,
        ...formData,
      });
      showSuccess('Payment method added successfully!');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add payment method.';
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
          onClick={() => navigate('/payment/add')}
          style={{ width: 'auto', marginBottom: '1.5rem' }}
        >
          <FiArrowLeft /> Back
        </button>

        <div className="card-header">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{typeInfo.icon}</div>
          <h1 className="card-title">Add {typeInfo.label}</h1>
          <p className="card-subtitle">Enter your {typeInfo.label.toLowerCase()} details</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {fields.map((field) => (
            <div key={field.name} className="form-group">
              <label htmlFor={`pf-${field.name}`} className="form-label">
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  id={`pf-${field.name}`}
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
                  id={`pf-${field.name}`}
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
              <><FiSave /> Save Payment Method</>
            )}
          </button>
        </form>
      </div>

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default PaymentForm;
