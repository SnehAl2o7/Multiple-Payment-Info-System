import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';

const PAYMENT_TYPES = [
  { type: 'Bank', label: 'Bank Account', icon: '🏦', description: 'Add your bank account details' },
  { type: 'Paytm', label: 'Paytm', icon: '📱', description: 'Link your Paytm number' },
  { type: 'UPI', label: 'UPI', icon: '⚡', description: 'Add your UPI ID' },
  { type: 'PayPal', label: 'PayPal', icon: '💳', description: 'Connect your PayPal email' },
  { type: 'USDT', label: 'USDT', icon: '₿', description: 'Add your USDT wallet address' },
];

function PaymentTypeSelection() {
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selected) {
      navigate(`/payment/add/${selected}`);
    }
  };

  return (
    <div className="fade-in" style={{ width: '100%', maxWidth: '600px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/dashboard')}
          style={{ width: 'auto', marginBottom: '1rem' }}
        >
          <FiArrowLeft /> Back to Dashboard
        </button>
        <h1 className="card-title" style={{ textAlign: 'left' }}>Choose Payment Type</h1>
        <p className="card-subtitle" style={{ textAlign: 'left' }}>Select the type of payment method you want to add</p>
      </div>

      <div className="payment-grid">
        {PAYMENT_TYPES.map((pt) => (
          <div
            key={pt.type}
            className={`payment-method-card ${selected === pt.type ? 'selected' : ''}`}
            onClick={() => setSelected(pt.type)}
          >
            <div className="payment-method-icon">{pt.icon}</div>
            <div className="payment-method-name">{pt.label}</div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>
              {pt.description}
            </p>
          </div>
        ))}
      </div>

      <button
        className="btn btn-primary"
        onClick={handleContinue}
        disabled={!selected}
        style={{ marginTop: '1.5rem' }}
      >
        Continue <FiArrowRight />
      </button>
    </div>
  );
}

export default PaymentTypeSelection;
