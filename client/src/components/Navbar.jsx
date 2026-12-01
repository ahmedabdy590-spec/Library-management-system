import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar({ id }) {
  const { readingList } = useReadingList();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header" id={id}>
      <Link className="brand" to="/" aria-label="OpenShelf home">
        <span className="brand-mark" aria-hidden="true">O</span>
        <span>open<span className="brand-light">shelf</span></span>
      </Link>
      <div className="header-note"><span className="status-dot" /> Your neighborhood library, online</div>
      <nav className="header-nav" aria-label="Main navigation">
        <Link to="/reading-list">Reading list <span className="nav-count">{readingList.length}</span></Link>
        <Link to="/spaces/book">Book a space</Link>
        {user ? (
          <button className="nav-action" onClick={handleLogout}>Log out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link className="nav-register" to="/register">Join</Link>
          </>
        )}
      </nav>
    </header>
  );
}
