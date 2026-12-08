const STATUS_COLOR_MAP = {
  booked: {
    bg: '#dbeafe',
    text: '#1e40af',
    border: '#93c5fd',
  },
  'in-transit': {
    bg: '#ffedd5',
    text: '#c2410c',
    border: '#fdba74',
  },
  'out-for-delivery': {
    bg: '#f3e8ff',
    text: '#7e22ce',
    border: '#d8b4fe',
  },
  delivered: {
    bg: '#dcfce7',
    text: '#15803d',
    border: '#86efac',
  },
  cancelled: {
    bg: '#e2e8f0',
    text: '#475569',
    border: '#cbd5e1',
  },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="sp-parcel-card">
      <div className="sp-parcel-top">
        <span className="sp-tracking-id">{trackingId}</span>
        {serviceType === 'express' && <span className="sp-express-tag">EXPRESS</span>}
      </div>

      <div className="sp-parcel-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div>
            <span className="sp-meta-label">Destination City</span>
            <span className="sp-meta-value" style={{ fontSize: '1.08rem', color: 'var(--sp-royal)' }}>
              {destinationCity}
            </span>
          </div>

          <span
            className="sp-status-pill"
            style={{
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              border: `1px solid ${statusStyle.border}`,
            }}
          >
            {status}
          </span>
        </div>

        <div className="sp-meta-grid">
          <div>
            <span className="sp-meta-label">Weight</span>
            <span className="sp-meta-value">{weightKg} kg</span>
          </div>
          <div>
            <span className="sp-meta-label">Service Type</span>
            <span className="sp-meta-value" style={{ textTransform: 'capitalize' }}>
              {serviceType}
            </span>
          </div>
          <div>
            <span className="sp-meta-label">Total Charge</span>
            <span className="sp-meta-value" style={{ color: 'var(--sp-navy)', fontWeight: 700 }}>
              ₹{charge}
            </span>
          </div>
          <div>
            <span className="sp-meta-label">Dispatch Status</span>
            <span className="sp-meta-value" style={{ textTransform: 'capitalize' }}>
              {status}
            </span>
          </div>
        </div>
      </div>

      <div className="sp-parcel-footer">
        <span style={{ fontSize: '0.78rem', color: 'var(--sp-muted)' }}>
          {status === 'booked' ? 'Eligible for cancellation' : 'Tracking lock active'}
        </span>

        {status === 'booked' && (
          <button
            type="button"
            className="sp-btn sp-btn-danger"
            style={{ padding: '0.42rem 0.9rem', fontSize: '0.82rem' }}
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
