import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api.js';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await api.post('/auth/login', form);
      setSession(response.data);
      navigate(location.state?.from ?? '/', { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'We could not sign you in.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="site-shell auth-shell">
      <Navbar />
      <main className="auth-main">
        <section className="form-card">
          <p className="eyebrow"><span className="eyebrow-line" /> WELCOME BACK</p>
          <h1>Log in to OpenShelf</h1>
          <p className="form-intro">Sign in to book a study space and keep your reading list close.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email</label>
            <input id="login-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
            <label htmlFor="login-password">Password</label>
            <input id="login-password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} required />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-dark form-submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Log in'}
            </button>
          </form>
          <p className="form-switch">New to OpenShelf? <Link to="/register">Create an account</Link></p>
        </section>
      </main>
      <footer className="site-footer"><Link className="brand footer-brand" to="/">OpenShelf</Link><p>Made for readers, by readers.</p><Link to="/">Back to catalog ↑</Link></footer>
    </div>
  );
}
