import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCheck, ArrowLeft } from 'lucide-react';

const PAGE_TITLES = {
  '/dashboard': 'Executive Management Dashboard',
  '/reporting/sales': 'Sales Performance & Analytics',
  '/reporting/inventory': 'Inventory Levels & Reorder Thresholds',
  '/reporting/hr': 'Staff Attendance & HR Analytics',
  '/reporting/feedback': 'Customer Feedback & Satisfaction',
  '/reporting/financial': 'Financial Statements & P&L',
  '/reporting/consolidated': 'Consolidated Operations Overview',
  '/reporting/export': 'Report Generation & CSV Export',
  '/kpi': 'Business Performance & KPI Dashboard',
  '/kpi/manage': 'KPI Target Configuration',
  '/kpi/targets': 'Target Management & Thresholds',
  '/kpi/evaluation': 'Performance Evaluation Matrix',
  '/kpi/history': 'KPI Historical Trends & Timeline',
  '/kpi/alerts': 'Operational Alerts & Underperforming Targets'
};

export default function Navbar() {
  const location = useLocation();
  const { role, setRole, availableRoles } = useAuth();

  const title = PAGE_TITLES[location.pathname] || 'Management Portal';
  const section = location.pathname.startsWith('/kpi') ? 'Business Performance & KPI' : 'Reporting & Analytics';

  return (
    <header className="app-navbar">
      <div className="navbar-breadcrumbs">
        <span className="breadcrumb-root">VikingsERP / {section}</span>
        <h1 className="page-heading">{title}</h1>
      </div>

      <div className="navbar-actions">
        <a
          href="http://localhost:5173"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            background: 'linear-gradient(135deg, #7f1d1d, #991b1b)',
            color: '#fff',
            border: '1px solid #ef4444',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: 700,
            textDecoration: 'none',
            boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
            transition: 'all 0.15s ease',
            marginRight: '8px'
          }}
          title="Return to Front-of-House POS, Inventory & Orders"
        >
          <ArrowLeft size={15} />
          <span>← Back to POS & Operations</span>
        </a>

        <div className="role-badge-picker">
          <UserCheck size={16} color="#B03030" />
          <span className="role-picker-label">Role:</span>
          <select
            className="role-select"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              window.location.reload();
            }}
          >
            {availableRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#34d399' }}>
          <ShieldCheck size={16} />
          <span>API Connected</span>
        </div>
      </div>
    </header>
  );
}
