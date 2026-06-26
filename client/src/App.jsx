import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/payment/Dashboard';
import PaymentTypeSelection from './components/payment/PaymentTypeSelection';
import PaymentForm from './components/payment/PaymentForm';
import EditPaymentForm from './components/payment/EditPaymentForm';
import AdminPanel from './components/admin/AdminPanel';
import './App.css';

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname === '/admin';

  return (
    <div className="app-container">
      <Navbar />
      <main className={isAdminRoute ? 'admin-container' : 'mobile-container'} style={{ paddingTop: '24px' }}>
        <Routes>
          {/* Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/payment/add" element={
            <ProtectedRoute>
              <PaymentTypeSelection />
            </ProtectedRoute>
          } />
          <Route path="/payment/add/:type" element={
            <ProtectedRoute>
              <PaymentForm />
            </ProtectedRoute>
          } />
          <Route path="/payment/edit/:id" element={
            <ProtectedRoute>
              <EditPaymentForm />
            </ProtectedRoute>
          } />

          {/* Admin route */}
          <Route path="/admin" element={
            <ProtectedRoute adminOnly>
              <AdminPanel />
            </ProtectedRoute>
          } />

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
