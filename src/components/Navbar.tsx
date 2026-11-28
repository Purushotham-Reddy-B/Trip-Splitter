import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

export function Navbar() {
  const tripName = useAppSelector((state) => state.trip.tripName);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink className="brand" to="/" end>
          <span className="brand-mark" aria-hidden="true">
            ₹
          </span>
          <span className="brand-text">
            Trip Splitter
            {tripName !== '' && <span className="brand-trip">{tripName}</span>}
          </span>
        </NavLink>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink className="nav-link" to="/" end>
            Expenses
          </NavLink>
          <NavLink className="nav-link" to="/expenses/new">
            Add expense
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
