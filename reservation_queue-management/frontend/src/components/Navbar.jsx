import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const navConfig = {
  customer: [
    { path: '/reservation', label: 'Reservation' },
    { path: '/my-reservations', label: 'My Reservations' },
    { path: '/queue-status', label: 'Queue Status' },
    { path: '/menu', label: 'Digital Menu' },
    { path: '/cart', label: 'Cart' },
    { path: '/order-status', label: 'Order Status' },
  ],
  reservation_staff: [
    { path: '/staff/reservations', label: 'Reservations' },
    { path: '/staff/queue', label: 'Queue' },
    { path: '/staff/tables', label: 'Tables' },
    { path: '/staff/seating', label: 'Seating' },
  ],
  cashier: [
    { path: '/staff/reservations', label: 'Reservations' },
    { path: '/staff/queue', label: 'Queue' },
    { path: '/staff/tables', label: 'Tables' },
    { path: '/staff/seating', label: 'Seating' },
  ],
  kitchen_staff: [
    { path: '/kitchen/orders', label: 'Orders' },
    { path: '/kitchen/order-status', label: 'Status Mgmt' },
  ],
  management: [
    { path: '/management/dashboard', label: 'Dashboard' },
    { path: '/staff/reservations', label: 'Reservations' },
    { path: '/staff/queue', label: 'Queue' },
    { path: '/staff/tables', label: 'Tables' },
    { path: '/staff/seating', label: 'Seating' },
    { path: '/kitchen/orders', label: 'Orders' },
  ],
  Owner: [
    { path: '/management/dashboard', label: 'Dashboard' },
    { path: '/staff/reservations', label: 'Reservations' },
    { path: '/staff/queue', label: 'Queue' },
    { path: '/staff/tables', label: 'Tables' },
    { path: '/staff/seating', label: 'Seating' },
    { path: '/kitchen/orders', label: 'Orders' },
  ],
  Manager: [
    { path: '/management/dashboard', label: 'Dashboard' },
    { path: '/staff/reservations', label: 'Reservations' },
    { path: '/staff/queue', label: 'Queue' },
    { path: '/staff/tables', label: 'Tables' },
    { path: '/staff/seating', label: 'Seating' },
    { path: '/kitchen/orders', label: 'Orders' },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const links = navConfig[user.role] || [];

  const handleLogout = () => {
    logout();
    window.location.href = 'http://localhost:5173/login';
  };

  const formatRole = (role) => {
    return role.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <div className="navbar-logo">VG</div>
          <div className="brand-text">
            <span className="brand-name">Viking Grill</span>
            <span className="brand-tagline">Bar • Billiards • KTV</span>
          </div>
        </NavLink>

        <button className="nav-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {links.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
              {link.path === '/cart' && itemCount > 0 && (
                <span style={{
                  marginLeft: '0.3rem',
                  backgroundColor: 'var(--color-primary)',
                  color: 'white',
                  borderRadius: '10px',
                  padding: '0.1rem 0.45rem',
                  fontSize: '0.68rem',
                  fontWeight: '700',
                }}>
                  {itemCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="nav-user">
          {/* Prominent Back to Vikings Customer Portal button - Customer */}
          {((user.role || '').toLowerCase() === 'customer') && (
            <a
              href="http://localhost:5173/customer"
              className="btn-pos-return"
              title="Return to Vikings Customer Portal"
            >
              ← Customer Portal
            </a>
          )}

          {/* Prominent Back to Vikings ERP button - Management / Owner / Manager */}
          {(user.role === 'management' || user.role === 'Owner' || user.role === 'Manager') && (
            <a
              href="http://localhost:5173/dashboard"
              className="btn-pos-return"
              title="Return to Vikings Main Dashboard"
            >
              ← Vikings ERP
            </a>
          )}

          {/* Prominent Back to POS & Billing button - Cashier role only */}
          {user.role === 'cashier' && (
            <a
              href="http://localhost:5173/pos/orders"
              className="btn-pos-return"
              title="Return to Vikings POS & Billing Module"
            >
              ← POS & Billing
            </a>
          )}

          {/* Prominent Back to Kitchen Inventory button - Kitchen role only */}
          {user.role === 'kitchen_staff' && (
            <a
              href="http://localhost:5173/inventory/stock-levels"
              className="btn-pos-return"
              title="Return to Vikings Kitchen Inventory"
            >
              ← Kitchen Inventory
            </a>
          )}

          <div className="nav-user-info">
            <div className="nav-user-name">{user.name}</div>
            <div className="nav-user-role">{formatRole(user.role)}</div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
