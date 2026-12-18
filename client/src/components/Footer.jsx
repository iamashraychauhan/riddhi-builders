import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { NAV, SITE } from '../config/site.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-big" aria-hidden="true">RIDDHI</div>
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>{SITE.tagline}. Residential, commercial and plotted developments across Nagpur and Chhindwara.</p>
          <div className="footer-social">
            <a href={SITE.social.instagram} aria-label="Instagram">IG</a>
            <a href={SITE.social.facebook} aria-label="Facebook">FB</a>
            <a href={SITE.social.youtube} aria-label="YouTube">YT</a>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4>Projects</h4>
          <ul>
            <li><Link to="/projects?status=Ongoing">Ongoing</Link></li>
            <li><Link to="/projects?status=Completed">Completed</Link></li>
            <li><Link to="/projects?status=Upcoming">Upcoming</Link></li>
            <li><Link to="/projects?category=Commercial">Commercial</Link></li>
          </ul>
        </div>
        <div>
          <h4>Visit us</h4>
          <ul className="footer-contact">
            <li><Icon name="pin" size={16} /> {SITE.address}</li>
            <li><Icon name="phone" size={16} /> <a href={SITE.phoneHref}>{SITE.phone}</a></li>
            <li><Icon name="mail" size={16} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><Icon name="clock" size={16} /> {SITE.hours}</li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
        <span className="footer-credit">
          Made by{' '}
          <a href={SITE.credit.url} target="_blank" rel="noopener">{SITE.credit.label}</a>
        </span>
        <span>Images and details are indicative; refer to MahaRERA / MPRERA registration for final specifications. <Link to="/privacy-policy">Privacy policy & disclaimer</Link></span>
      </div>
    </footer>
  );
}
