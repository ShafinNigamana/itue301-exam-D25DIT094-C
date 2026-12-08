import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');

  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const res = await apiRequest('/hubs');
        if (active && res.ok && Array.isArray(res.data?.data)) {
          const hubList = res.data.data;
          setHubs(hubList);
          const firstOperational = hubList.find((h) => h.isOperational) || hubList[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (active) {
          setFormError('Unable to load regional hubs. Please ensure the backend server is running.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived purely during render — never stored in separate state
  const numericWeight = Number(weightKg);
  const isValidWeight = Number.isFinite(numericWeight) && numericWeight > 0;
  const basePlusWeight = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(basePlusWeight * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setBookingResult(null);

    if (!originHubId) {
      setFormError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setFormError('Please enter a destination city.');
      return;
    }
    if (!isValidWeight || numericWeight < 0.1 || numericWeight > 30) {
      setFormError('Parcel weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      if (!res.ok) {
        setFormError(res.data?.message || 'Unable to book parcel. Please check your inputs.');
        return;
      }

      setBookingResult(res.data.data);
      setDestinationCity('');
    } catch {
      setFormError('Network error while booking parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="sp-container">
      <section className="sp-page-banner">
        <div>
          <span className="sp-banner-kicker">Courier Dispatch Counter</span>
          <h1>Book a New Parcel</h1>
          <p>Select an operational origin hub, enter parcel metrics, and confirm your server-verified tariff.</p>
        </div>
        <Link to="/my-parcels" className="sp-btn sp-btn-outline">
          View My Parcels
        </Link>
      </section>

      <div className="sp-split-grid">
        <section className="sp-card">
          <div className="sp-card-header-strip">
            <h2>Shipment Details</h2>
            <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Connected to MongoDB</span>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
            {formError && <div className="sp-alert sp-alert-error">{formError}</div>}

            {bookingResult && (
              <div className="sp-alert sp-alert-success">
                Parcel booked! Server Tracking ID: <strong>{bookingResult.trackingId}</strong> (Verified Charge: ₹
                {bookingResult.charge}).{' '}
                <Link to="/my-parcels" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                  Track in My Parcels
                </Link>
              </div>
            )}

            <div className="sp-form-group">
              <label className="sp-label" htmlFor="originHubId">
                Origin Hub
              </label>
              <select
                id="originHubId"
                className="sp-select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                {hubsLoading ? (
                  <option value="">Loading regional hubs…</option>
                ) : hubs.length === 0 ? (
                  <option value="">No hubs found (run backend seed)</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} ({hub.city}) {!hub.isOperational ? '— [Non-Operational]' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sp-form-group">
              <label className="sp-label" htmlFor="destinationCity">
                Destination City
              </label>
              <input
                id="destinationCity"
                type="text"
                className="sp-input"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g., Surat, Mumbai, Pune"
                required
              />
            </div>

            <div className="sp-form-group">
              <label className="sp-label" htmlFor="weightKg">
                Weight (kg)
              </label>
              <input
                id="weightKg"
                type="number"
                className="sp-input"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="sp-form-group">
              <label className="sp-label" htmlFor="serviceType">
                Service Type
              </label>
              <select
                id="serviceType"
                className="sp-select"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (1.0× Base Tariff)</option>
                <option value="express">Express Priority (1.5× Tariff)</option>
              </select>
            </div>

            <button
              type="submit"
              className="sp-btn sp-btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || hubsLoading}
            >
              {submitting ? 'Booking Parcel…' : 'Confirm Parcel Booking'}
            </button>
          </form>
        </section>

        {/* Live Render-Derived Tariff Summary Card */}
        <aside className="sp-card">
          <div className="sp-card-header-strip">
            <h3>Live Tariff Estimator</h3>
            <span
              className="sp-express-tag"
              style={{ background: serviceType === 'express' ? 'var(--sp-accent)' : '#334155' }}
            >
              {serviceType.toUpperCase()}
            </span>
          </div>

          <div style={{ padding: '1.5rem' }}>
            <div
              style={{
                background: 'var(--sp-tint)',
                border: '1px solid var(--sp-border-tint)',
                borderRadius: '12px',
                padding: '1.25rem',
                marginBottom: '1.25rem',
              }}
            >
              <span className="sp-meta-label">Real-Time Quote</span>
              <p
                className="font-display"
                style={{ margin: '0.35rem 0 0', fontSize: '1.65rem', fontWeight: 800, color: 'var(--sp-royal)' }}
              >
                Estimated charge: ₹{estimatedCharge}
              </p>
            </div>

            <div style={{ display: 'grid', gap: '0.65rem', fontSize: '0.9rem', color: 'var(--sp-muted)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Base Handling Fee</span>
                <strong>₹{isValidWeight ? 50 : 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Weight Fee (₹20 × {isValidWeight ? numericWeight : 0} kg)</span>
                <strong>₹{isValidWeight ? (20 * numericWeight).toFixed(0) : 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Service Multiplier</span>
                <strong>{serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
