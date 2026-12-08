import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const FILTER_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

const BADGE_STYLES = {
  booked: { bg: '#dbeafe', text: '#1e40af' },
  'in-transit': { bg: '#ffedd5', text: '#c2410c' },
  'out-for-delivery': { bg: '#f3e8ff', text: '#7e22ce' },
  delivered: { bg: '#dcfce7', text: '#15803d' },
  cancelled: { bg: '#e2e8f0', text: '#475569' },
};

function getNextStatus(currentStatus) {
  const index = STATUS_FLOW.indexOf(currentStatus);
  if (index === -1 || index >= STATUS_FLOW.length - 1) {
    return null;
  }
  return STATUS_FLOW[index + 1];
}

export default function AgentPanel() {
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [parcelsError, setParcelsError] = useState('');
  const [parcelFilter, setParcelFilter] = useState('All');
  const [updatingParcelId, setUpdatingParcelId] = useState(null);
  const [parcelFeedback, setParcelFeedback] = useState('');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubFeedback, setHubFeedback] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setParcelsLoading(true);
      setParcelsError('');
      setHubsLoading(true);

      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          apiRequest('/parcels', { token }),
          apiRequest('/hubs'),
        ]);

        if (!active) return;

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (parcelsRes.ok && Array.isArray(parcelsRes.data?.data)) {
          setParcels(parcelsRes.data.data);
        } else {
          setParcelsError('Unable to load consignments right now.');
        }

        if (hubsRes.ok && Array.isArray(hubsRes.data?.data)) {
          setHubs(hubsRes.data.data);
        } else {
          setHubFeedback('Unable to load hub availability.');
        }
      } catch {
        if (active) {
          setParcelsError('Unable to load consignments right now.');
        }
      } finally {
        if (active) {
          setParcelsLoading(false);
          setHubsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleAdvanceStatus(parcel) {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setParcelFeedback('');
    setUpdatingParcelId(parcel._id);

    try {
      const res = await apiRequest(`/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (res.ok && res.data?.data) {
        const updated = res.data.data;
        setParcels((prev) =>
          prev.map((item) =>
            item._id === updated._id ? { ...item, status: updated.status } : item
          )
        );
        setParcelFeedback(`${parcel.trackingId} updated to '${updated.status}'.`);
      } else {
        setParcelFeedback(res.data?.message || 'Unable to advance parcel status.');
      }
    } catch {
      setParcelFeedback('Network error while updating parcel status.');
    } finally {
      setUpdatingParcelId(null);
    }
  }

  async function handleToggleHub(hubId) {
    setHubFeedback('');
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
        setHubFeedback(res.data.message);
      } else {
        setHubFeedback(res.data?.message || 'Failed to update hub.');
      }
    } catch {
      setHubFeedback('Network error updating hub.');
    }
  }

  const visibleParcels =
    parcelFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === parcelFilter);

  return (
    <main className="sp-container">
      <section className="sp-page-banner">
        <div>
          <span className="sp-banner-kicker">Operations &amp; Dispatch Console</span>
          <h1>Agent Panel</h1>
          <p>
            Signed in as {customer?.name || 'Agent'} ({role || 'agent'}) — advance consignment delivery stages and
            manage hub readiness.
          </p>
        </div>
      </section>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h2>Parcel Status Updates</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <label htmlFor="agent-parcel-filter" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Filter:
              </label>
              <select
                id="agent-parcel-filter"
                value={parcelFilter}
                onChange={(e) => setParcelFilter(e.target.value)}
                style={{
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.4)',
                  padding: '0.22rem 0.5rem',
                  fontSize: '0.8rem',
                  background: '#ffffff',
                  color: 'var(--sp-navy)',
                  fontWeight: 600,
                }}
              >
                {FILTER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ padding: '1.25rem' }}>
            {parcelFeedback && <div className="sp-alert sp-alert-info">{parcelFeedback}</div>}

            {parcelsLoading ? (
              <p style={{ margin: 0, color: 'var(--sp-muted)' }}>Loading active consignments…</p>
            ) : parcelsError ? (
              <div className="sp-alert sp-alert-error" style={{ marginBottom: 0 }}>
                {parcelsError}
              </div>
            ) : visibleParcels.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--sp-muted)' }}>
                {parcels.length === 0
                  ? 'No consignments booked yet.'
                  : `No consignments with status '${parcelFilter}'.`}
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '0.8rem' }}>
                {visibleParcels.map((parcel) => {
                  const nextStatus = getNextStatus(parcel.status);
                  const badge = BADGE_STYLES[parcel.status] || BADGE_STYLES.cancelled;

                  return (
                    <div
                      key={parcel._id}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.9rem',
                        padding: '0.95rem 1.1rem',
                        border: '1px solid var(--sp-border)',
                        borderRadius: '11px',
                        background: '#ffffff',
                      }}
                    >
                      <div style={{ minWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <strong className="font-display" style={{ color: 'var(--sp-royal)', fontSize: '0.92rem' }}>
                            {parcel.trackingId}
                          </strong>
                          {parcel.serviceType === 'express' && <span className="sp-express-tag">EXPRESS</span>}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--sp-text)', marginTop: '0.2rem' }}>
                          {parcel.originHubId?.city || 'Origin Hub'} → <strong>{parcel.destinationCity}</strong> ·{' '}
                          {parcel.weightKg} kg · ₹{parcel.charge}
                        </div>
                        {parcel.customerId && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--sp-muted)', marginTop: '0.12rem' }}>
                            Customer: {parcel.customerId.name} ({parcel.customerId.email})
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <span
                          className="sp-status-pill"
                          style={{ backgroundColor: badge.bg, color: badge.text }}
                        >
                          {parcel.status}
                        </span>

                        {nextStatus ? (
                          <button
                            type="button"
                            className="sp-btn sp-btn-primary"
                            style={{ padding: '0.44rem 0.9rem', fontSize: '0.82rem' }}
                            disabled={updatingParcelId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                          >
                            {updatingParcelId === parcel._id ? 'Updating…' : `Move to ${nextStatus}`}
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--sp-muted)', fontWeight: 600 }}>
                            {parcel.status === 'delivered' ? 'Completed' : 'Closed'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h3>Regional Hub Operational Controls</h3>
            <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Hub Availability Controls</span>
          </div>
          <div style={{ padding: '1.25rem' }}>
            {hubFeedback && <div className="sp-alert sp-alert-info">{hubFeedback}</div>}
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
