import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const LIFECYCLE_STAGES = [
  {
    step: '01',
    status: 'booked',
    title: 'Parcel Booked',
    detail: 'Created from an operational origin hub with server-computed charge and SP tracking ID. Owner cancellation permitted.',
  },
  {
    step: '02',
    status: 'in-transit',
    title: 'In Transit',
    detail: 'Agent advances parcel along the forward-only dispatch chain after hub intake.',
  },
  {
    step: '03',
    status: 'out-for-delivery',
    title: 'Out for Delivery',
    detail: 'Assigned to the regional courier for final destination delivery.',
  },
  {
    step: '04',
    status: 'delivered',
    title: 'Delivered',
    detail: 'Final state reached; status progression locks cleanly in MongoDB.',
  },
];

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

  // Live hub directory fetched directly from GET /api/v1/hubs (no fabricated hub data)
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchPublicHubs() {
      setHubsLoading(true);
      setHubsError('');
      try {
        const res = await apiRequest('/hubs');
        if (!active) return;

        if (res.ok && Array.isArray(res.data?.data)) {
          setHubs(res.data.data);
        } else {
          setHubsError('Unable to fetch hub status from API.');
        }
      } catch {
        if (active) {
          setHubsError('Backend API is offline. Start Express on port 5000 to view live hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    fetchPublicHubs();
    return () => {
      active = false;
    };
  }, []);

  const operationalCount = hubs.filter((h) => h.isOperational).length;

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
    <div>
      {/* Band 1: Full-Bleed Architectural Logistics Hero + Portal Access */}
      <section className="sp-landing-hero">
        <img
          src="/images/logistics-aisle.jpg"
          alt="High-bay courier sorting and warehouse aisle"
          className="sp-landing-hero-bg"
        />
        <div className="sp-landing-hero-scrim" />

        <div className="sp-landing-hero-inner">
          <div>
            <span className="sp-hero-kicker">SwiftParcel Courier Booking &amp; Tracking</span>
            <h1 className="sp-hero-title">
              Transparent Parcel Booking, Live Tracking &amp; Role-Safe Dispatch.
            </h1>
            <p className="sp-hero-copy">
              Built to replace manual phone bookings and shared spreadsheets: customers calculate exact tariffs and
              track shipments in real time, delivery agents advance statuses forward-only, and hub listings are
              cached in memory for rapid reads.
            </p>
            <div className="sp-hero-actions">
              <a href="#hub-network" className="sp-btn sp-btn-primary">
                View Live Hub Network
              </a>
              <a href="#dispatch-policy" className="sp-btn sp-btn-ghost-light">
                Tariff &amp; Lifecycle Rules
              </a>
            </div>
          </div>

          {/* Embedded Login / Registration Portal Card */}
          <div className="sp-card" id="portal-access">
            <div className="sp-card-header-strip">
              <h2>
                {token ? 'Active Portal Session' : mode === 'login' ? 'SwiftParcel Sign In' : 'Customer Registration'}
              </h2>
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

            <div style={{ padding: '1.4rem' }}>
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
                          placeholder="10-digit phone number"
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
                      : 'Register Customer Account'}
                  </button>

                  <div
                    style={{
                      marginTop: '1rem',
                      paddingTop: '0.9rem',
                      borderTop: '1px solid var(--sp-border)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <span style={{ fontSize: '0.76rem', color: 'var(--sp-muted)' }}>Seeded demo credentials:</span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="sp-btn sp-btn-outline"
                        style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                        onClick={() => fillDemoCredentials('customer')}
                      >
                        Customer
                      </button>
                      <button
                        type="button"
                        className="sp-btn sp-btn-outline"
                        style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                        onClick={() => fillDemoCredentials('agent')}
                      >
                        Agent
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Key Scalars Strip (Only real API values & exact spec rules) */}
      <section className="sp-scalars-band" aria-label="System Key Scalars">
        <div className="sp-scalars-inner">
          <div className="sp-scalar-item">
            <span className="sp-scalar-value">{hubsLoading ? '—' : hubsError ? 'Offline' : `${operationalCount} / ${hubs.length}`}</span>
            <span className="sp-scalar-label">Live Operational Hubs</span>
          </div>
          <div className="sp-scalar-item">
            <span className="sp-scalar-value">₹50 + ₹20/kg</span>
            <span className="sp-scalar-label">Standard Tariff Rule</span>
          </div>
          <div className="sp-scalar-item">
            <span className="sp-scalar-value">1.5× Rounded</span>
            <span className="sp-scalar-label">Express Priority Multiplier</span>
          </div>
          <div className="sp-scalar-item">
            <span className="sp-scalar-value">0.1 – 30 kg</span>
            <span className="sp-scalar-label">Validated Weight Range</span>
          </div>
        </div>
      </section>

      {/* Band 3: About Platform & Forward-Only Dispatch Flow (Visual Photo + Lifecycle Grid) */}
      <section className="sp-section" id="dispatch-policy">
        <div className="sp-section-head">
          <div>
            <span className="sp-section-eyebrow">System Architecture &amp; Workflow</span>
            <h2 className="sp-section-title">How SwiftParcel Moves Consignments</h2>
          </div>
        </div>

        <div className="sp-split-grid">
          <div className="sp-photo-frame" style={{ height: '100%', minHeight: '320px' }}>
            <img src="/images/warehouse-hub.jpg" alt="Regional parcel sorting floor and storage racks" />
            <div className="sp-photo-caption">
              <strong className="font-display" style={{ display: 'block', fontSize: '1.05rem' }}>
                Verified Origin Intake &amp; Automated Server Pricing
              </strong>
              <span style={{ fontSize: '0.84rem', color: '#dbeafe' }}>
                Bookings validate hub readiness in MongoDB and emit asynchronous dispatch notifications without blocking
                the API response.
              </span>
            </div>
          </div>

          <div className="sp-flow-grid">
            {LIFECYCLE_STAGES.map((stage) => (
              <article key={stage.status} className="sp-flow-step">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="font-display" style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--sp-accent)' }}>
                    STAGE {stage.step}
                  </span>
                  <code style={{ fontSize: '0.75rem', background: 'var(--sp-tint)', color: 'var(--sp-royal)', padding: '0.15rem 0.45rem', borderRadius: '6px' }}>
                    {stage.status}
                  </code>
                </div>
                <h3 style={{ margin: '0 0 0.35rem', fontSize: '1rem', color: 'var(--sp-navy)' }}>{stage.title}</h3>
                <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--sp-muted)', lineHeight: 1.55 }}>{stage.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Live Regional Hub Network (Directly from GET /api/v1/hubs) */}
      <section className="sp-section" id="hub-network" style={{ paddingTop: '0.5rem' }}>
        <div className="sp-section-head">
          <div>
            <span className="sp-section-eyebrow">Live MongoDB Directory (Cached 60s TTL)</span>
            <h2 className="sp-section-title">Regional Dispatch Hubs</h2>
          </div>
          <span className="sp-role-chip">Source: GET /api/v1/hubs</span>
        </div>

        {hubsLoading ? (
          <div className="sp-card" style={{ padding: '1.75rem', textAlign: 'center' }} role="status">
            <p className="font-display" style={{ margin: 0, color: 'var(--sp-royal)', fontWeight: 700 }}>
              Loading live hubs from Express API…
            </p>
          </div>
        ) : hubsError ? (
          <div className="sp-alert sp-alert-error">{hubsError}</div>
        ) : hubs.length === 0 ? (
          <div className="sp-card" style={{ padding: '1.75rem', textAlign: 'center', color: 'var(--sp-muted)' }}>
            No hubs seeded yet. Run <code>npm run seed</code> inside <code>backend/</code>.
          </div>
        ) : (
          <div className="sp-hub-grid">
            {hubs.map((hub) => (
              <article key={hub._id} className="sp-card" style={{ padding: '1.2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <span
                    className="sp-status-pill"
                    style={{
                      backgroundColor: hub.isOperational ? '#dcfce7' : '#fee2e2',
                      color: hub.isOperational ? '#15803d' : '#b91c1c',
                    }}
                  >
                    {hub.isOperational ? 'Operational' : 'Non-Operational'}
                  </span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--sp-muted)' }}>
                    PIN: {hub.pincode}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem', color: 'var(--sp-navy)' }}>{hub.name}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--sp-muted)' }}>City: {hub.city}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Band 5: Dispatch Circular & Fleet Operations */}
      <section className="sp-section" style={{ paddingTop: '0.5rem' }}>
        <div className="sp-split-grid">
          <div className="sp-card">
            <div className="sp-card-header-strip">
              <h3>Dispatch Circular &amp; System Rules</h3>
              <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>API v1 Policy</span>
            </div>
            <div style={{ padding: '1.35rem', fontSize: '0.9rem', color: 'var(--sp-muted)', lineHeight: 1.7 }}>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.6rem' }}>
                <li>
                  <strong>Pricing Formula:</strong> <code>charge = Math.round((50 + 20 × weightKg) × multiplier)</code>{' '}
                  where standard = <code>1.0</code> and express = <code>1.5</code> (always recomputed server-side).
                </li>
                <li>
                  <strong>Operational Hub Enforcement:</strong> Booking from a hub marked{' '}
                  <code>isOperational: false</code> returns HTTP <code>400</code>.
                </li>
                <li>
                  <strong>Role Separation:</strong> Public registration creates <code>customer</code> accounts only;{' '}
                  <code>agent</code> accounts manage hub status and forward parcel transitions via lazy-loaded{' '}
                  <code>/agent</code>.
                </li>
                <li>
                  <strong>Cancellation Policy:</strong> Only parcel owners can cancel, and only while status is{' '}
                  <code>booked</code>.
                </li>
              </ul>
            </div>
          </div>

          <div className="sp-photo-frame" style={{ height: '300px' }}>
            <img
              src="/images/hero-delivery-van.jpg"
              alt="Courier loading parcels into regional dispatch vehicle"
              style={{ objectPosition: 'center 35%' }}
            />
            <div className="sp-photo-caption">
              <strong className="font-display" style={{ display: 'block', fontSize: '1rem' }}>
                Last-Mile Courier Dispatch
              </strong>
              <span style={{ fontSize: '0.82rem', color: '#dbeafe' }}>
                Example: 2 kg Express parcel computes to (50 + 40) × 1.5 = ₹135.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer className="sp-footer">
        <div className="sp-footer-inner">
          <div>
            <strong className="font-display" style={{ color: '#ffffff', fontSize: '1rem' }}>
              SwiftParcel
            </strong>{' '}
            — Courier Booking &amp; Tracking System (ITUE301 Set A)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem' }}>
            <a href="#portal-access">Portal Login</a>
            <a href="#hub-network">Regional Hubs</a>
            <a href="#dispatch-policy">Tariff Rules</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
