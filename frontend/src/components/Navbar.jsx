import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-mark">§</span>
          Marginalia
        </Link>

        <nav className="navbar-links">
          {user ? (
            <>
              <Link to="/new" className="btn btn-primary btn-sm">
                Write a post
              </Link>
              <Link to="/my-posts" className="navbar-text-link">
                My posts
              </Link>
              <Link to="/profile" className="navbar-user" title={user.username}>
                <Avatar username={user.username} color={user.avatar_color} size="sm" />
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-text-link">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
