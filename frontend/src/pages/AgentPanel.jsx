import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const res = await apiRequest('/hubs');
        if (active && res.ok && Array.isArray(res.data?.data)) {
          setHubs(res.data.data);
        }
      } catch {
        if (active) {
          setStatusMessage('Unable to load hub overview.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  async function handleToggleHub(hubId) {
    setStatusMessage('');
    try {
      const res = await apiRequest(`/hubs/${hubId}`, {
        method: 'PATCH',
        token,
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (res.ok && res.data?.data) {
        const updated = res.data.data;
        setHubs((prev) => prev.map((h) => (h._id === updated._id ? updated : h)));
        setStatusMessage(res.data.message);
      } else {
        setStatusMessage(res.data?.message || 'Failed to update hub.');
      }
    } catch {
      setStatusMessage('Network error updating hub.');
    }
  }

  return (
    <main className="sp-container">
      <section className="sp-page-banner">
        <div>
          <span className="sp-banner-kicker">Operations &amp; Dispatch Console (Lazy Loaded)</span>
          <h1>Agent Panel</h1>
          <p>
            Signed in as {customer?.name || 'Agent'} ({role || 'agent'}) — manage parcel dispatch updates and hub status.
          </p>
        </div>
      </section>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h2>Parcel Status Updates</h2>
            <span className="sp-role-chip">Agent Only</span>
          </div>
          <div style={{ padding: '1.5rem' }}>
            <p style={{ marginTop: 0, color: 'var(--sp-muted)' }}>
              Placeholder for delivery agent parcel status updates (
              <code>booked → in-transit → out-for-delivery → delivered</code>).
            </p>
            <div className="sp-alert sp-alert-info" style={{ marginBottom: 0 }}>
              Route chunk loaded dynamically via <code>React.lazy</code> + <code>Suspense</code>.
            </div>
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h3>Regional Hub Operational Controls</h3>
            <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Cache Invalidating Controls</span>
          </div>
          <div style={{ padding: '1.25rem' }}>
            {statusMessage && <div className="sp-alert sp-alert-info">{statusMessage}</div>}
            {hubsLoading ? (
              <p style={{ margin: 0, color: 'var(--sp-muted)' }}>Loading regional hubs…</p>
            ) : (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {hubs.map((hub) => (
                  <div
                    key={hub._id}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.85rem 1rem',
                      border: '1px solid var(--sp-border)',
                      borderRadius: '10px',
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--sp-navy)' }}>{hub.name}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--sp-muted)' }}>
                        {hub.city} · {hub.pincode}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span
                        className="sp-status-pill"
                        style={{
                          backgroundColor: hub.isOperational ? '#dcfce7' : '#fee2e2',
                          color: hub.isOperational ? '#15803d' : '#b91c1c',
                        }}
                      >
                        {hub.isOperational ? 'Operational' : 'Offline'}
                      </span>
                      <button
                        type="button"
                        className="sp-btn sp-btn-outline"
                        style={{ padding: '0.38rem 0.75rem', fontSize: '0.8rem' }}
                        onClick={() => handleToggleHub(hub._id)}
                      >
                        Toggle Status
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
