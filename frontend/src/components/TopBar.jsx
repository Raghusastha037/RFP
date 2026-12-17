import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/rfps', label: 'RFPs' },
  { to: '/brain', label: 'Brain' },
  { to: '/files', label: 'Files' },
];

export default function TopBar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="top glass">
      <Link className="logo" to="/rfps">
        signal<b>78</b>
      </Link>
      <nav className="nav" aria-label="Primary">
        {NAV_LINKS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'on' : '')}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="who">
        <span>{user?.name}</span>
        <button type="button" className="btn ghost small" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </div>
  );
}
