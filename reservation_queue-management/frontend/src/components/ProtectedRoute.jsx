import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  if (!user) {
    window.location.href = 'http://localhost:5173/login?redirect=reservation';
    return null;
  }

  if (roles) {
    const userRoleLower = (user.role || '').toLowerCase();
    const isManagementRole = ['owner', 'manager', 'management'].includes(userRoleLower);
    const isAllowed =
      roles.some((r) => r.toLowerCase() === userRoleLower) ||
      (isManagementRole && roles.some((r) => r.toLowerCase() === 'management'));

    if (!isAllowed) {
      // Redirect to appropriate home page based on role
      const roleHome = {
        customer: '/menu',
        reservation_staff: '/staff/reservations',
        cashier: '/staff/reservations',
        kitchen_staff: '/kitchen/orders',
        management: '/management/dashboard',
        owner: '/management/dashboard',
        manager: '/management/dashboard',
      };
      return <Navigate to={roleHome[userRoleLower] || '/login'} replace />;
    }
  }

  return children;
}
