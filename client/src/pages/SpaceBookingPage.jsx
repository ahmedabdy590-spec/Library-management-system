import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api, getApiErrorMessage } from '../api.js';

function today() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({ spaceId: '', date: '', startTime: '', endTime: '' });
  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get('/bookings/spaces', { signal: controller.signal })
      .then((response) => setSpaces(response.data))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') {
          setError(getApiErrorMessage(requestError, 'We could not load study spaces.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSpaces(false);
      });
    return () => controller.abort();
  }, []);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setMessage('');
    setError('');
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    if (form.endTime <= form.startTime) {
      setError('Choose an end time later than the start time.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/bookings', {
        spaceId: Number(form.spaceId),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
      });
      setMessage(`Your booking for ${response.data.space.name} on ${form.date} from ${form.startTime} to ${form.endTime} is confirmed.`);
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'We could not create this booking.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="site-shell auth-shell">
      <Navbar />
      <main className="auth-main booking-main">
        <section className="form-card booking-card">
          <p className="eyebrow"><span className="eyebrow-line" /> A PLACE TO FOCUS</p>
          <h1>Book a study space</h1>
          <p className="form-intro">Choose a space and time. Your booking is confirmed only after the library checks availability.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="space-id">Study space</label>
            <select id="space-id" name="spaceId" value={form.spaceId} onChange={handleChange} required disabled={loadingSpaces || spaces.length === 0}>
              <option value="">{loadingSpaces ? 'Loading study spaces…' : 'Select a study space'}</option>
              {spaces.map((space) => <option key={space.id} value={space.id}>{space.name} ({space.capacity} {space.capacity === 1 ? 'seat' : 'seats'})</option>)}
            </select>
            {error && !form.spaceId && spaces.length === 0 && <p className="form-error" role="alert">{error}</p>}
            <div className="time-fields">
              <div>
                <label htmlFor="booking-date">Date</label>
                <input id="booking-date" name="date" type="date" min={today()} value={form.date} onChange={handleChange} required />
              </div>
              <div>
                <label htmlFor="start-time">Start time</label>
                <input id="start-time" name="startTime" type="time" value={form.startTime} onChange={handleChange} required />
              </div>
              <div>
                <label htmlFor="end-time">End time</label>
                <input id="end-time" name="endTime" type="time" value={form.endTime} onChange={handleChange} required />
              </div>
            </div>
            {error && !(spaces.length === 0 && !form.spaceId) && <p className="form-error" role="alert">{error}</p>}
            {message && <p className="form-success" role="status">{message}</p>}
            <button className="button button-dark form-submit" disabled={submitting || loadingSpaces || spaces.length === 0}>
              {submitting ? 'Checking availability…' : 'Request booking'}
            </button>
          </form>
          <Link className="back-link booking-back" to="/">← Back to the catalog</Link>
        </section>
      </main>
      <footer className="site-footer"><Link className="brand footer-brand" to="/">OpenShelf</Link><p>Made for readers, by readers.</p><Link to="/">Back to catalog ↑</Link></footer>
    </div>
  );
}
