import { Link } from 'react-router-dom';

// Temporary mark until I get the logo file from the client.
// When it arrives: put it in /public/logo.png and swap the <svg> for
// <img src="/logo.png" alt="Riddhi Builders" height="38" />
export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo--light' : ''}`} aria-label="Riddhi Builders home">
      <svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true">
        <path className="logo-draw" d="M14 50V26l12-8v32M26 50V14l14 8v28M40 50V30l10 6v14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M10 50h44" stroke="var(--brass)" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <span className="logo-text">
        <strong>RIDDHI</strong>
        <small>BUILDERS</small>
      </span>
    </Link>
  );
}
