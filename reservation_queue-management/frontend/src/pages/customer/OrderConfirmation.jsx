import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import EmptyState from '../../components/common/EmptyState';

const DEFAULT_TABLE_OPTIONS = [
  { area: '🍽️ Main Dining', tables: [
    { code: 'Table T-01', label: 'Table T-01 (4 Seats - Window View)' },
    { code: 'Table T-02', label: 'Table T-02 (4 Seats - Center Floor)' },
    { code: 'Table T-03', label: 'Table T-03 (2 Seats - Cozy Booth)' },
    { code: 'Table T-04', label: 'Table T-04 (6 Seats - Large Booth)' },
    { code: 'Table T-05', label: 'Table T-05 (8 Seats - Family Table)' },
  ]},
  { area: '🍺 Bar & High Tops', tables: [
    { code: 'Bar B-01', label: 'Bar B-01 (2 Seats - Counter)' },
    { code: 'Bar B-02', label: 'Bar B-02 (2 Seats - Counter)' },
    { code: 'Bar B-03', label: 'Bar B-03 (4 Seats - High Top)' },
  ]},
  { area: '🎱 Billiards Hall', tables: [
    { code: 'Billiards BIL-01', label: 'Billiards Table BIL-01 (Tournament 1)' },
    { code: 'Billiards BIL-02', label: 'Billiards Table BIL-02 (Tournament 2)' },
  ]},
  { area: '🎤 KTV VIP Suites', tables: [
    { code: 'KTV-01', label: 'VIP KTV Room KTV-01 (Vikings Suite - 10 Pax)' },
    { code: 'KTV-02', label: 'VIP KTV Room KTV-02 (Valhalla Suite - 12 Pax)' },
    { code: 'KTV-03', label: 'VIP KTV Room KTV-03 (Odin Suite - 8 Pax)' },
  ]},
  { area: '🛍️ Takeout & Other', tables: [
    { code: 'Takeout Counter', label: 'Takeout / Pick-up Counter' },
  ]},
];

const QUICK_TABLES = [
  { label: '🍽️ Table T-01', value: 'Table T-01' },
  { label: '🍽️ Table T-02', value: 'Table T-02' },
  { label: '🍺 Bar B-01', value: 'Bar B-01' },
  { label: '🎱 Billiards BIL-01', value: 'Billiards BIL-01' },
  { label: '🎤 KTV-01', value: 'KTV-01' },
  { label: '🛍️ Takeout', value: 'Takeout Counter' },
];

const QUICK_NOTES = [
  '🥢 Extra Utensils',
  '🥤 Serve Drinks First',
  '🌶️ Less Spicy',
  '🥣 Extra Sauce / Gravy',
  '🧊 Less Ice',
  '🥡 Separate Packaging',
];

export default function OrderConfirmation() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [tableNumber, setTableNumber] = useState('Table T-01');
  const [tableOptions, setTableOptions] = useState(DEFAULT_TABLE_OPTIONS);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch live tables from backend
  useEffect(() => {
    const fetchTables = async () => {
      try {
        const res = await api.get('/tables');
        if (res.data?.tables && res.data.tables.length > 0) {
          const areaLabels = {
            main: '🍽️ Main Dining',
            bar: '🍺 Bar & High Tops',
            billiards: '🎱 Billiards Hall',
            ktv: '🎤 KTV VIP Suites',
          };
          const grouped = {};
          res.data.tables.forEach(t => {
            const areaKey = areaLabels[t.area] || '📍 Other Area';
            if (!grouped[areaKey]) grouped[areaKey] = [];
            grouped[areaKey].push({
              code: t.table_number.startsWith('Table') ? t.table_number : `Table ${t.table_number}`,
              label: `${t.table_number} (${t.capacity} Seats — ${t.status})`,
            });
          });
          const options = Object.keys(grouped).map(area => ({ area, tables: grouped[area] }));
          options.push({ area: '🛍️ Takeout & Other', tables: [{ code: 'Takeout Counter', label: 'Takeout / Pick-up Counter' }] });
          setTableOptions(options);
        }
      } catch {
        // Fall back to pre-seeded DEFAULT_TABLE_OPTIONS
      }
    };
    fetchTables();
  }, []);

  if (items.length === 0) {
    return (
      <div className="page-container">
        <EmptyState
          illustration="receipt"
          title="No items to confirm."
          description="Add items to your cart before placing an order."
          actionLabel="Browse Menu"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  const handleConfirm = async () => {
    setError('');
    setLoading(true);

    try {
      const orderItems = items.map(i => ({
        menu_item_id: i.menu_item_id,
        quantity: i.quantity,
      }));

      await api.post('/orders', {
        items: orderItems,
        table_number: tableNumber || undefined,
        notes: notes || undefined,
      });

      clearCart();
      navigate('/order-status');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Order Confirmation</h1>
        <p>Review your order before submitting</p>
        <div className="accent-line"></div>
      </div>

      <div style={{ maxWidth: '700px' }}>
        {error && <div className="alert alert-error">⚠ {error}</div>}

        <div className="card mb-2">
          <div className="card-header">
            <h3>Order Items</h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{items.length} item{items.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Price</th>
                  <th style={{ textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.menu_item_id}>
                    <td>
                      <div style={{ fontWeight: '500' }}>{item.name}</div>
                    </td>
                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>₱{item.price.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: '600' }}>
                      ₱{(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card mb-2">
          <div className="card-body">
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ fontWeight: '600', display: 'flex', justifyContent: 'space-between' }}>
                <span>Select Table / Room *</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-primary, #dc2626)' }}>Selected: {tableNumber}</span>
              </label>

              {/* Grouped Dropdown */}
              <select
                className="form-select"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.9rem', fontSize: '0.95rem' }}
              >
                {tableOptions.map(group => (
                  <optgroup key={group.area} label={group.area}>
                    {group.tables.map(t => (
                      <option key={t.code} value={t.code}>
                        {t.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {/* Quick Select Buttons */}
              <div style={{ marginTop: '0.6rem' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Quick Click to Select:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {QUICK_TABLES.map(qt => (
                    <button
                      key={qt.value}
                      type="button"
                      onClick={() => setTableNumber(qt.value)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.8rem',
                        borderRadius: '6px',
                        border: tableNumber === qt.value ? '1px solid #ef4444' : '1px solid var(--border-color, #374151)',
                        background: tableNumber === qt.value ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-elevated, #1f2937)',
                        color: tableNumber === qt.value ? '#f87171' : 'var(--text-secondary, #d1d5db)',
                        cursor: 'pointer',
                        fontWeight: tableNumber === qt.value ? '600' : '400',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {qt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontWeight: '600' }}>Special Instructions (Optional)</label>
              
              {/* Quick Instruction Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
                {QUICK_NOTES.map(qn => {
                  const isSelected = notes.includes(qn);
                  return (
                    <button
                      key={qn}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setNotes(prev => prev.replace(qn, '').replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '').trim());
                        } else {
                          setNotes(prev => (prev.trim() ? `${prev.trim()}, ${qn}` : qn));
                        }
                      }}
                      style={{
                        padding: '0.3rem 0.65rem',
                        fontSize: '0.78rem',
                        borderRadius: '6px',
                        border: isSelected ? '1px solid #3b82f6' : '1px solid var(--border-color, #374151)',
                        background: isSelected ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-elevated, #1f2937)',
                        color: isSelected ? '#60a5fa' : 'var(--text-muted, #9ca3af)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {isSelected ? `✓ ${qn}` : `+ ${qn}`}
                    </button>
                  );
                })}
              </div>

              <textarea
                className="form-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Or type any specific kitchen or dining request..."
                rows={2}
              />
            </div>
          </div>
        </div>

        <div className="cart-summary">
          <div className="cart-summary-row total">
            <span>Total Amount</span>
            <span className="amount">₱{total.toFixed(2)}</span>
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={() => navigate('/cart')} style={{ flex: 1 }}>
              ← Back to Cart
            </button>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleConfirm}
              disabled={loading}
              style={{ flex: 1 }}
            >
              {loading ? 'Placing Order...' : '✓ Confirm Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
