import { Link, NavLink } from 'react-router-dom';
import { useAppAuth } from '../auth/AppAuthContext';
import { useRoles } from '../hooks/useRoles';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAppAuth();
  const { isAdmin } = useRoles();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">✓</span>
          TaskFlow Manager
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
          <NavLink to="/tasks/new">New Task</NavLink>
          {isAdmin && <NavLink to="/admin">Admin Panel</NavLink>}
        </nav>

        <div className="user-section">
          <div className="user-info">
            <span className="user-name">{user?.name || user?.email}</span>
            <span className="user-role">{isAdmin ? 'Admin' : 'User'}</span>
          </div>
          <button type="button" className="btn btn-outline" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
