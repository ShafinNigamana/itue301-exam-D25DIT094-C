import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const regRes = await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, password, phone },
        });

        if (!regRes.ok) {
          setError(regRes.data?.message || 'Registration failed. Please check your details.');
          return;
        }

        // Auto-login newly registered customer
        const loginRes = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });

        if (!loginRes.ok || !loginRes.data?.token) {
          setSuccessMsg('Account created! Please sign in with your credentials.');
          setMode('login');
          return;
        }

        login({
          customer: loginRes.data.customer,
          token: loginRes.data.token,
          role: loginRes.data.customer.role,
        });
        navigate('/my-parcels');
        return;
      }

      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      if (!res.ok || !res.data?.token) {
        setError(res.data?.message || 'Invalid email or password.');
        return;
      }

      const loggedUser = res.data.customer;
      login({
        customer: loggedUser,
        token: res.data.token,
        role: loggedUser.role,
      });

      navigate(loggedUser.role === 'agent' ? '/agent' : '/my-parcels');
    } catch {
      setError('Unable to reach SwiftParcel server. Ensure backend is running.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials(type) {
    setMode('login');
    setError('');
    setSuccessMsg('');
    if (type === 'agent') {
      setEmail('agent@swiftparcel.com');
      setPassword('Agent@123');
    } else {
      setEmail('aarav@swiftparcel.com');
      setPassword('Customer@123');
    }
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

        {/* Right Authentication Card */}
        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h2>{token ? 'Active Session' : mode === 'login' ? 'SwiftParcel Sign In' : 'Create Customer Account'}</h2>
            {!token && (
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  style={{
                    border: '1px solid rgba(255,255,255,0.4)',
                    background: mode === 'login' ? 'var(--sp-accent)' : 'transparent',
                    color: '#ffffff',
                    padding: '0.25rem 0.65rem',
                    borderRadius: '6px',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  style={{
                    border: '1px solid rgba(255,255,255,0.4)',
                    background: mode === 'register' ? 'var(--sp-accent)' : 'transparent',
                    color: '#ffffff',
                    padding: '0.25rem 0.65rem',
                    borderRadius: '6px',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Register
                </button>
              </div>
            )}
          </div>

          <div style={{ padding: '1.5rem' }}>
            {token ? (
              <div>
                <div className="sp-alert sp-alert-info">
                  Signed in as <strong>{customer?.name}</strong> ({customer?.email}) · Role:{' '}
                  <strong style={{ textTransform: 'uppercase' }}>{role}</strong>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                  {role !== 'agent' && (
                    <>
                      <Link to="/book" className="sp-btn sp-btn-primary">
                        Book a Parcel
                      </Link>
                      <Link to="/my-parcels" className="sp-btn sp-btn-royal">
                        View My Parcels
                      </Link>
                    </>
                  )}
                  {role === 'agent' && (
                    <Link to="/agent" className="sp-btn sp-btn-royal">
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
                {successMsg && <div className="sp-alert sp-alert-success">{successMsg}</div>}

                {mode === 'register' && (
                  <>
                    <div className="sp-form-group">
                      <label className="sp-label" htmlFor="reg-name">
                        Full Name
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        className="sp-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div className="sp-form-group">
                      <label className="sp-label" htmlFor="reg-phone">
                        Phone Number
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        className="sp-input"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                      />
                    </div>
                  </>
                )}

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
                  <label className="sp-label" htmlFor="login-password">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="sp-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                  />
                </div>

                <button type="submit" className="sp-btn sp-btn-primary" style={{ width: '100%' }} disabled={submitting}>
                  {submitting
                    ? 'Authenticating…'
                    : mode === 'login'
                    ? 'Sign In to SwiftParcel'
                    : 'Create Customer Account'}
                </button>

                <div
                  style={{
                    marginTop: '1.15rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--sp-border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', color: 'var(--sp-muted)' }}>Quick-fill seeded demo:</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                      onClick={() => fillDemoCredentials('customer')}
                    >
                      Customer
                    </button>
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                      onClick={() => fillDemoCredentials('agent')}
                    >
                      Agent
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
