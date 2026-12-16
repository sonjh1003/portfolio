import { Link } from 'react-router-dom';
import profile from '../data/profile.json';
import { useScrollToSection } from '../lib/util.js';

export default function Nav() {
  const scrollTo = useScrollToSection();
  return (
    <div className="topbar">
      <div className="nav">
        <Link to="/" className="brand" onClick={() => window.scrollTo(0, 0)}>
          {profile.brand}
        </Link>
        <div className="nav-links">
          {profile.nav.map((n) => (
            <button key={n.target} type="button" className="nav-link" onClick={() => scrollTo(n.target)}>
              {n.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
