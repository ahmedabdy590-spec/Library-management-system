import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api.js';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await api.post('/auth/register', form);
      setSession(response.data);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'We could not create your account.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="site-shell auth-shell">
      <Navbar />
      <main className="auth-main">
        <section className="form-card">
          <p className="eyebrow"><span className="eyebrow-line" /> YOUR LIBRARY STARTS HERE</p>
          <h1>Create an account</h1>
          <p className="form-intro">Join OpenShelf to plan your next read and reserve a study space.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="register-name">Name</label>
            <input id="register-name" name="name" autoComplete="name" minLength="2" maxLength="100" value={form.name} onChange={handleChange} required />
            <label htmlFor="register-email">Email</label>
            <input id="register-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
            <label htmlFor="register-password">Password</label>
            <input id="register-password" name="password" type="password" autoComplete="new-password" minLength="12" maxLength="72" value={form.password} onChange={handleChange} required />
            <small className="field-hint">Use at least 12 characters.</small>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-dark form-submit" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="form-switch">Already a member? <Link to="/login">Log in</Link></p>
        </section>
      </main>
      <footer className="site-footer"><Link className="brand footer-brand" to="/">OpenShelf</Link><p>Made for readers, by readers.</p><Link to="/">Back to catalog ↑</Link></footer>
    </div>
  );
}
