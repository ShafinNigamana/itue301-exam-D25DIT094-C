export default function SwiftParcelLogo({ compact = false }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
      <svg
        width={compact ? 36 : 44}
        height={compact ? 36 : 44}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0, filter: 'drop-shadow(0 6px 12px rgba(14, 42, 43, 0.24))' }}
      >
        <defs>
          <linearGradient id="spLogoPetrol" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0e2a2b" />
            <stop offset="55%" stopColor="#134e4a" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
          <linearGradient id="spLogoSignal" x1="12" y1="40" x2="58" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
        </defs>

        <path d="M32 7L54 19.5V44.5L32 57L10 44.5V19.5L32 7Z" fill="url(#spLogoPetrol)" />
        <path d="M32 7L54 19.5L32 32L10 19.5L32 7Z" fill="#5eead4" fillOpacity="0.24" />
        <path d="M32 32L54 19.5V44.5L32 57V32Z" fill="#081b1c" fillOpacity="0.42" />
        <path d="M21 13.2L43 25.8L38.5 28.4L16.5 15.8L21 13.2Z" fill="#ccfbf1" fillOpacity="0.9" />

        <path
          d="M5 36.5C16.5 34.5 28 29 44.5 17.5L49 20.5C34.5 32.5 22 39.2 8 42.5L5 36.5Z"
          fill="url(#spLogoSignal)"
        />
        <path
          d="M12 45.5C22.5 43.2 32.5 38.2 44.8 29.2L47.8 32.2C36.8 41.2 26.5 46.5 14.5 49.2L12 45.5Z"
          fill="#ffffff"
          fillOpacity="0.94"
        />
        <circle cx="50.5" cy="16.5" r="4.2" fill="#ea580c" stroke="#ffffff" strokeWidth="1.8" />
      </svg>

      <div style={{ lineHeight: 1.1 }}>
        <p className="sp-brand-title" style={{ display: 'flex', alignItems: 'center', gap: '0.18rem' }}>
          <span style={{ color: 'var(--sp-navy)' }}>Swift</span>
          <span style={{ color: 'var(--sp-royal)' }}>Parcel</span>
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '999px',
              backgroundColor: 'var(--sp-accent)',
              display: 'inline-block',
              marginLeft: '2px',
              alignSelf: 'flex-start',
              marginTop: '3px',
            }}
          />
        </p>
        <span className="sp-brand-sub">Regional Logistics · Express Dispatch</span>
      </div>
    </div>
  );
}
