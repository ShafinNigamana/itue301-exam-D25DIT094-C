import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const res = await apiRequest('/parcels/my', { token });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          if (active) {
            setError('Unable to load your parcels. Please try again.');
          }
          return;
        }

        if (active) {
          setParcels(Array.isArray(res.data?.data) ? res.data.data : []);
        }
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) {
      return;
    }

    try {
      const res = await apiRequest(`/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok || !res.data?.data) {
        setActionError(res.data?.message || 'Could not cancel parcel.');
        return;
      }

      const updatedParcel = res.data.data;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === updatedParcel._id ? { ...parcel, ...updatedParcel } : parcel
        )
      );
    } catch {
      setActionError('Network error while cancelling parcel.');
    }
  }

  // Client-side filter derived during render without an extra API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <main className="sp-container">
      <section className="sp-page-banner">
        <div>
          <span className="sp-banner-kicker">Customer Consignments</span>
          <h1>My Parcels</h1>
          <p>Live consignments fetched from SwiftParcel backend with client-side status filtering.</p>
        </div>
        <Link to="/book" className="sp-btn sp-btn-primary">
          + Book New Parcel
        </Link>
      </section>

      <section
        className="sp-card"
        style={{
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div>
          <strong className="font-display" style={{ color: 'var(--sp-navy)' }}>
            Showing {filteredParcels.length} of {parcels.length} parcels
          </strong>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <label className="sp-label" htmlFor="status-filter" style={{ margin: 0 }}>
            Filter by Status:
          </label>
          <select
            id="status-filter"
            className="sp-select"
            style={{ width: 'auto', minWidth: '185px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>
      </section>

      {actionError && <div className="sp-alert sp-alert-error">{actionError}</div>}

      {loading ? (
        <div className="sp-card" style={{ padding: '2.25rem', textAlign: 'center' }} role="status">
          <p className="font-display" style={{ margin: 0, fontWeight: 700, color: 'var(--sp-royal)' }}>
            Loading your parcels…
          </p>
        </div>
      ) : error ? (
        <div className="sp-alert sp-alert-error" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="sp-card" style={{ padding: '2.25rem', textAlign: 'center' }}>
          <p style={{ margin: '0 0 1rem', color: 'var(--sp-muted)' }}>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels match the '${statusFilter}' status filter.`}
          </p>
          <Link to="/book" className="sp-btn sp-btn-royal">
            Book Your First Parcel
          </Link>
        </div>
      ) : (
        <section className="sp-parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
}
