import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { customer, role } = useAuth();

  return (
    <main className="sp-container">
      <section className="sp-page-banner">
        <div>
          <span className="sp-banner-kicker">Operations &amp; Dispatch Console</span>
          <h1>Agent Panel</h1>
          <p>
            Signed in as {customer?.name || 'Agent'} ({role || 'agent'}) — manage parcel progression and hub readiness.
          </p>
        </div>
      </section>

      <section className="sp-card">
        <div className="sp-card-header-strip">
          <h2>Parcel Status Updates</h2>
          <span className="sp-role-chip">Agent Only</span>
        </div>
        <div style={{ padding: '1.5rem' }}>
          <p style={{ marginTop: 0, color: 'var(--sp-muted)' }}>
            Placeholder for delivery agent parcel status updates (<code>booked → in-transit → out-for-delivery → delivered</code>)
            and regional hub operational controls.
          </p>
          <div className="sp-alert sp-alert-info" style={{ marginBottom: 0 }}>
            Agent dispatch workflow queue ready for live status transitions.
          </div>
        </div>
      </section>
    </main>
  );
}
