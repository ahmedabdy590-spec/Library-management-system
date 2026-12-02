import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import Navbar from '../components/Navbar.jsx';
import { api, getApiErrorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, clearList } = useReadingList();
  const { token } = useAuth();
  const [pendingBookId, setPendingBookId] = useState(null);
  const [feedback, setFeedback] = useState({});

  async function requestBorrow(book) {
    setPendingBookId(book.id);
    setFeedback((current) => ({ ...current, [book.id]: null }));
    try {
      const response = await api.post('/borrow-requests', { bookId: book.id });
      setFeedback((current) => ({
        ...current,
        [book.id]: {
          type: 'success',
          message: `Request submitted (${response.data.status.toLowerCase()}). A librarian must approve it.`,
        },
      }));
    } catch (error) {
      setFeedback((current) => ({
        ...current,
        [book.id]: { type: 'error', message: getApiErrorMessage(error, 'Could not request this book.') },
      }));
    } finally {
      setPendingBookId(null);
    }
  }

  return (
    <div className="site-shell detail-shell">
      <Navbar />
      <main className="reading-list-main">
        <p className="eyebrow"><span className="eyebrow-line" /> YOUR SAVED STORIES</p>
        <div className="page-heading-row">
          <div>
            <h1 className="page-title">My reading list</h1>
            <p className="form-intro">{readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved on this device.</p>
          </div>
          {readingList.length > 0 && <button className="button button-outline" onClick={clearList}>Clear list</button>}
        </div>
        {readingList.length > 0 ? (
          <section className="book-grid" aria-label="Saved books">
            {readingList.map((book) => (
              <div className="reading-list-item" key={book.id}>
                <BookCard book={book} />
                <div className="reading-list-actions">
                  {token ? (
                    <button
                      className="button button-dark"
                      onClick={() => requestBorrow(book)}
                      disabled={pendingBookId === book.id}
                    >
                      {pendingBookId === book.id ? 'Sending request…' : 'Request to borrow'}
                    </button>
                  ) : (
                    <Link className="button button-outline" to="/login">Log in to request</Link>
                  )}
                  {feedback[book.id] && (
                    <p className={feedback[book.id].type === 'error' ? 'form-error' : 'form-success'} role="status">
                      {feedback[book.id].message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </section>
        ) : (
          <div className="state-panel empty-panel">
            <span className="state-icon" aria-hidden="true">♡</span>
            <h2>Your list is waiting for a story</h2>
            <p>Save books from the catalog and they will stay here, even after you reload.</p>
            <Link className="button button-dark" to="/">Browse the catalog</Link>
          </div>
        )}
      </main>
      <footer className="site-footer"><Link className="brand footer-brand" to="/">OpenShelf</Link><p>Made for readers, by readers.</p><Link to="/">Back to catalog ↑</Link></footer>
    </div>
  );
}
