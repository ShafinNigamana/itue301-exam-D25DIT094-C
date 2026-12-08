import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  const isActive = (path) => (location.pathname === path ? 'sp-nav-link active' : 'sp-nav-link');

  return (
    <header>
      <div className="sp-utility-bar">
        <div className="sp-utility-inner">
          <span className="sp-utility-badge">
            <span className="sp-pulse-dot" />
            SwiftParcel Regional Courier Network · Gujarat Corridor
          </span>
          <span>Dispatch Desk: 09:00 – 21:00 IST · Standard &amp; Express 1.5x</span>
        </div>
      </div>

      <nav className="sp-navbar" aria-label="Primary Navigation">
        <div className="sp-nav-inner">
          <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="sp-brand">
            <div className="sp-brand-mark" aria-hidden="true">
              SP
            </div>
            <div>
              <p className="sp-brand-title">SwiftParcel</p>
              <span className="sp-brand-sub">Courier Booking &amp; Tracking</span>
            </div>
          </Link>

          <div className="sp-nav-links">
            <Link to="/" className={isActive('/')}>
              {token ? 'Portal Home' : 'Login'}
            </Link>

            {token && role !== 'agent' && (
              <>
                <Link to="/book" className={isActive('/book')}>
                  Book Parcel
                </Link>
                <Link to="/my-parcels" className={isActive('/my-parcels')}>
                  My Parcels
                </Link>
              </>
            )}

            {token && role === 'agent' && (
              <Link to="/agent" className={isActive('/agent')}>
                Agent Panel
              </Link>
            )}

            {token && (
              <div className="sp-nav-user">
                <span className="sp-role-chip">{role || 'customer'}</span>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--sp-navy)' }}>
                  {customer?.name || 'User'}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="sp-btn sp-btn-outline"
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
