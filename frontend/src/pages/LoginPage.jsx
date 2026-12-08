import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('aarav@swiftparcel.com');
  const [name, setName] = useState('Aarav Patel');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    login({
      customer: {
        name: name.trim() || 'SwiftParcel User',
        email: email.trim().toLowerCase(),
        role: selectedRole,
      },
      token: 'task1-preview-token',
      role: selectedRole,
    });

    navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels');
  }

  return (
    <main className="sp-container">
      <div className="sp-split-grid">
        {/* Left Institutional Hero & Circular Bulletin */}
        <section>
          <span
            className="sp-role-chip"
            style={{ marginBottom: '0.9rem', display: 'inline-block', padding: '0.35rem 0.8rem' }}
          >
            Regional Logistics Command · Gujarat
          </span>
          <h1
            style={{
              fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)',
              color: 'var(--sp-navy)',
              margin: '0 0 0.85rem',
              lineHeight: 1.12,
            }}
          >
            Fast, Verified Parcel Booking &amp; Live Dispatch Control.
          </h1>
          <p style={{ color: 'var(--sp-muted)', lineHeight: 1.7, maxWidth: '58ch', margin: '0 0 1.5rem' }}>
            Book regional shipments from verified operational hubs, calculate transparent tariffs in real time, and
            track every stage from dispatch to doorstep delivery without spreadsheet conflicts.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '0.9rem',
              marginBottom: '1.5rem',
            }}
          >
            <div className="sp-card" style={{ padding: '1rem' }}>
              <span className="sp-meta-label">Regional Hubs</span>
              <strong className="font-display" style={{ fontSize: '1.35rem', color: 'var(--sp-royal)' }}>
                4 Hubs
              </strong>
            </div>
            <div className="sp-card" style={{ padding: '1rem' }}>
              <span className="sp-meta-label">Standard Tariff</span>
              <strong className="font-display" style={{ fontSize: '1.35rem', color: 'var(--sp-blue)' }}>
                ₹50 + ₹20/kg
              </strong>
            </div>
            <div className="sp-card" style={{ padding: '1rem' }}>
              <span className="sp-meta-label">Express Priority</span>
              <strong className="font-display" style={{ fontSize: '1.35rem', color: 'var(--sp-accent)' }}>
                1.5× Rate
              </strong>
            </div>
          </div>

          {/* Institutional Notice Board Card inspired by CHARUSAT Announcements */}
          <div className="sp-card">
            <div className="sp-card-header-strip">
              <h3>Dispatch Circular &amp; Tariff Policy</h3>
              <span style={{ fontSize: '0.74rem', opacity: 0.9 }}>AY 2026–27</span>
            </div>
            <div style={{ padding: '1.1rem 1.25rem', fontSize: '0.88rem', color: 'var(--sp-muted)', lineHeight: 1.65 }}>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', display: 'grid', gap: '0.45rem' }}>
                <li>
                  <strong>Weight Limit:</strong> Parcels accepted between <code>0.1 kg</code> and <code>30 kg</code>.
                </li>
                <li>
                  <strong>Transparent Billing:</strong> <code>₹50 base + ₹20 × weight (kg)</code>, multiplied by{' '}
                  <code>1.5</code> for Express service.
                </li>
                <li>
                  <strong>Cancellation Window:</strong> Bookings may be cancelled while status remains{' '}
                  <code>booked</code>.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Right Sign-In Card */}
        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h2>{token ? 'Active Session' : 'SwiftParcel Portal Login'}</h2>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>v1.0 Portal</span>
          </div>

          <div style={{ padding: '1.5rem' }}>
            {token ? (
              <div>
                <div className="sp-alert sp-alert-info">
                  Signed in as <strong>{customer?.name}</strong> ({customer?.email}) · Role:{' '}
                  <strong style={{ textTransform: 'uppercase' }}>{role}</strong>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <Link to="/book" className="sp-btn sp-btn-primary">
                    Book a Parcel
                  </Link>
                  <Link to="/my-parcels" className="sp-btn sp-btn-royal">
                    View My Parcels
                  </Link>
                  {role === 'agent' && (
                    <Link to="/agent" className="sp-btn sp-btn-outline">
                      Open Agent Panel
                    </Link>
                  )}
                  <button type="button" onClick={logout} className="sp-btn sp-btn-danger">
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {error && <div className="sp-alert sp-alert-error">{error}</div>}

                <div className="sp-form-group">
                  <label className="sp-label" htmlFor="login-name">
                    Full Name
                  </label>
                  <input
                    id="login-name"
                    type="text"
                    className="sp-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="sp-form-group">
                  <label className="sp-label" htmlFor="login-email">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    className="sp-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="sp-form-group">
                  <label className="sp-label" htmlFor="login-role">
                    Portal Role (Task 1 Preview)
                  </label>
                  <select
                    id="login-role"
                    className="sp-select"
                    value={selectedRole}
                    onChange={(e) => {
                      const nextRole = e.target.value;
                      setSelectedRole(nextRole);
                      if (nextRole === 'agent') {
                        setName('SwiftParcel Agent');
                        setEmail('agent@swiftparcel.com');
                      } else {
                        setName('Aarav Patel');
                        setEmail('aarav@swiftparcel.com');
                      }
                    }}
                  >
                    <option value="customer">Customer</option>
                    <option value="agent">Delivery Agent</option>
                  </select>
                </div>

                <button type="submit" className="sp-btn sp-btn-primary" style={{ width: '100%' }}>
                  Enter SwiftParcel Portal
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
