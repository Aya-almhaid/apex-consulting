import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Apex <span>Consulting</span>
      </Link>
      <div className="nav-links">
        <Link to="/services">Services</Link>
        <Link to="/contact">Get a Quote</Link>
        {user ? (
          <>
            <Link to="/admin">Admin</Link>
            <button onClick={handleLogout}>Log Out</button>
          </>
        ) : (
          <Link to="/login">Admin Login</Link>
        )}
      </div>
    </nav>
  );
}
