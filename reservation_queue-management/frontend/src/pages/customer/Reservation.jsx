import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function Reservation() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    reservation_date: '',
    reservation_time: '',
    guests: '',
    table_preference: 'any',
    notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/reservations', {
        ...form,
        guests: parseInt(form.guests),
      });
      navigate('/my-reservations');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create reservation.');
    } finally {
      setLoading(false);
    }
  };

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const QUICK_TIMES = [
    { label: '11:30 AM', value: '11:30' },
    { label: '12:30 PM', value: '12:30' },
    { label: '6:00 PM', value: '18:00' },
    { label: '7:00 PM', value: '19:00' },
    { label: '8:00 PM', value: '20:00' },
    { label: '9:00 PM', value: '21:00' },
  ];

  const QUICK_GUESTS = [2, 4, 6, 8, 10];

  const TABLE_PREFERENCES = [
    { value: 'any', label: '✨ Any Area' },
    { value: 'main', label: '🍽️ Main Dining' },
    { value: 'bar', label: '🍺 Bar Area' },
    { value: 'billiards', label: '🎱 Billiards' },
    { value: 'ktv', label: '🎤 KTV VIP Room' },
  ];

  const QUICK_OCCASIONS = [
    '🎂 Birthday Celebration',
    '👨‍👩‍👧 Family Dinner',
    '🍻 Barkada Night Out',
    '💼 Business Meeting',
    '🤫 Quiet Corner Table',
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Make a Reservation</h1>
        <p>Reserve your table or VIP entertainment room at Viking Grill</p>
        <div className="accent-line"></div>
      </div>

      <div style={{ maxWidth: '640px' }}>
        <div className="card">
          <div className="card-header">
            <h3>Reservation Details</h3>
          </div>
          <div className="card-body">
            {error && <div className="alert alert-error">⚠ {error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="res-date">Reservation Date *</label>
                  <input
                    id="res-date"
                    name="reservation_date"
                    type="date"
                    className="form-input"
                    min={today}
                    value={form.reservation_date}
                    onChange={handleChange}
                    required
                  />
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.4rem' }}>
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, reservation_date: today }))}
                      style={{
                        padding: '0.25rem 0.55rem',
                        fontSize: '0.75rem',
                        borderRadius: '4px',
                        border: form.reservation_date === today ? '1px solid #ef4444' : '1px solid var(--border-color, #374151)',
                        background: form.reservation_date === today ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-elevated, #1f2937)',
                        color: form.reservation_date === today ? '#f87171' : 'var(--text-muted, #9ca3af)',
                        cursor: 'pointer'
                      }}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, reservation_date: tomorrow }))}
                      style={{
                        padding: '0.25rem 0.55rem',
                        fontSize: '0.75rem',
                        borderRadius: '4px',
                        border: form.reservation_date === tomorrow ? '1px solid #ef4444' : '1px solid var(--border-color, #374151)',
                        background: form.reservation_date === tomorrow ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-elevated, #1f2937)',
                        color: form.reservation_date === tomorrow ? '#f87171' : 'var(--text-muted, #9ca3af)',
                        cursor: 'pointer'
                      }}
                    >
                      Tomorrow
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="res-time">Reservation Time *</label>
                  <input
                    id="res-time"
                    name="reservation_time"
                    type="time"
                    className="form-input"
                    value={form.reservation_time}
                    onChange={handleChange}
                    required
                  />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.4rem' }}>
                    {QUICK_TIMES.map(t => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setForm(prev => ({ ...prev, reservation_time: t.value }))}
                        style={{
                          padding: '0.2rem 0.45rem',
                          fontSize: '0.72rem',
                          borderRadius: '4px',
                          border: form.reservation_time === t.value ? '1px solid #3b82f6' : '1px solid var(--border-color, #374151)',
                          background: form.reservation_time === t.value ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-elevated, #1f2937)',
                          color: form.reservation_time === t.value ? '#60a5fa' : 'var(--text-muted, #9ca3af)',
                          cursor: 'pointer'
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="res-guests">Number of Guests *</label>
                  <input
                    id="res-guests"
                    name="guests"
                    type="number"
                    className="form-input"
                    min="1"
                    max="20"
                    placeholder="How many guests?"
                    value={form.guests}
                    onChange={handleChange}
                    required
                  />
                  <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.4rem' }}>
                    {QUICK_GUESTS.map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setForm(prev => ({ ...prev, guests: String(g) }))}
                        style={{
                          padding: '0.2rem 0.55rem',
                          fontSize: '0.75rem',
                          borderRadius: '4px',
                          border: form.guests === String(g) ? '1px solid #10b981' : '1px solid var(--border-color, #374151)',
                          background: form.guests === String(g) ? 'rgba(16, 185, 129, 0.2)' : 'var(--bg-elevated, #1f2937)',
                          color: form.guests === String(g) ? '#34d399' : 'var(--text-muted, #9ca3af)',
                          cursor: 'pointer'
                        }}
                      >
                        {g} Pax
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="res-pref">Table Preference</label>
                  <select
                    id="res-pref"
                    name="table_preference"
                    className="form-select"
                    value={form.table_preference}
                    onChange={handleChange}
                  >
                    {TABLE_PREFERENCES.map(tp => (
                      <option key={tp.value} value={tp.value}>{tp.label}</option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.4rem' }}>
                    {TABLE_PREFERENCES.map(tp => (
                      <button
                        key={tp.value}
                        type="button"
                        onClick={() => setForm(prev => ({ ...prev, table_preference: tp.value }))}
                        style={{
                          padding: '0.2rem 0.5rem',
                          fontSize: '0.72rem',
                          borderRadius: '4px',
                          border: form.table_preference === tp.value ? '1px solid #f59e0b' : '1px solid var(--border-color, #374151)',
                          background: form.table_preference === tp.value ? 'rgba(245, 158, 11, 0.2)' : 'var(--bg-elevated, #1f2937)',
                          color: form.table_preference === tp.value ? '#fbbf24' : 'var(--text-muted, #9ca3af)',
                          cursor: 'pointer'
                        }}
                      >
                        {tp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="res-notes">Special Requests & Occasion</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.5rem' }}>
                  {QUICK_OCCASIONS.map(occ => {
                    const isSelected = form.notes.includes(occ);
                    return (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setForm(prev => ({
                              ...prev,
                              notes: prev.notes.replace(occ, '').replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '').trim()
                            }));
                          } else {
                            setForm(prev => ({
                              ...prev,
                              notes: prev.notes.trim() ? `${prev.notes.trim()}, ${occ}` : occ
                            }));
                          }
                        }}
                        style={{
                          padding: '0.25rem 0.6rem',
                          fontSize: '0.75rem',
                          borderRadius: '6px',
                          border: isSelected ? '1px solid #ec4899' : '1px solid var(--border-color, #374151)',
                          background: isSelected ? 'rgba(236, 72, 153, 0.2)' : 'var(--bg-elevated, #1f2937)',
                          color: isSelected ? '#f472b6' : 'var(--text-muted, #9ca3af)',
                          cursor: 'pointer'
                        }}
                      >
                        {isSelected ? `✓ ${occ}` : `+ ${occ}`}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  id="res-notes"
                  name="notes"
                  className="form-textarea"
                  placeholder="Or type any custom requests (e.g., high chair, quiet table, cake preparation)..."
                  value={form.notes}
                  onChange={handleChange}
                  rows={2}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Reservation'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
