import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api.js';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverColors = ['#284f47', '#a74f38', '#374a72', '#796136', '#6a435d'];

export default function BookDetail() {
  const { id } = useParams();
  const { addBook, removeBook, isInReadingList } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setBook(null);

    api.get(`/books/${id}`, { signal: controller.signal })
      .then((response) => setBook(response.data))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') {
          setError(
            requestError.response?.status === 404
              ? 'We couldn’t find a book with that ID.'
              : getApiErrorMessage(requestError, 'We could not load this book.'),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, retryCount]);

  if (loading) {
    return (
      <main className="detail-state" aria-busy="true">
        <Link className="back-link" to="/">← Back to the shelves</Link>
        <div className="detail-skeleton" />
        <p>Finding that story...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="detail-state">
        <Link className="back-link" to="/">← Back to the shelves</Link>
        <div className="state-panel error-panel" role="alert">
          <span className="state-icon" aria-hidden="true">!</span>
          <h1>Book unavailable</h1>
          <p>{error}</p>
          <button className="button button-dark" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
        </div>
      </main>
    );
  }

  if (!book) return null;

  const isSaved = isInReadingList(book.id);

  const addedDate = new Date(book.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="site-shell detail-shell">
      <Navbar />

      <main className="detail-main">
        <Link className="back-link" to="/">← Back to the shelves</Link>
        <div className="detail-layout">
          <div className="detail-cover-wrap">
            <div className="detail-cover" style={{ '--cover-color': coverColors[book.genreId % coverColors.length] }}>
              <span className="cover-genre">{book.genre?.name ?? 'Library pick'}</span>
              <span className="detail-cover-title">{book.title}</span>
              <span className="cover-rule" />
              <span className="cover-author">{book.author}</span>
              <span className="cover-seal" aria-hidden="true">OS</span>
            </div>
            <p className="detail-cover-caption">A story waiting to be discovered</p>
          </div>

          <article className="detail-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> BOOK DETAILS</p>
            <span className="detail-genre">{book.genre?.name ?? 'Uncategorized'}</span>
            <h1>{book.title}</h1>
            <p className="detail-byline">by <span>{book.author}</span></p>
            <p className="detail-description">
              This catalog record includes the book’s genre, identifier, and current copy availability.
            </p>

            <div className="availability-card">
              <span className={`availability-dot ${book.availableCopies > 0 ? 'is-available' : 'is-unavailable'}`} />
              <div>
                <strong>{book.availableCopies > 0 ? 'Available to borrow' : 'Currently checked out'}</strong>
                <span>{book.availableCopies} of {book.totalCopies} copies available</span>
              </div>
            </div>

            <dl className="book-facts">
              <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
              <div><dt>Catalog ID</dt><dd>#{book.id}</dd></div>
              <div><dt>Added to catalog</dt><dd>{addedDate}</dd></div>
            </dl>

            <div className="detail-actions">
              <button
                className="button button-dark"
                onClick={() => isSaved ? removeBook(book.id) : addBook(book)}
              >
                {isSaved ? 'Remove from reading list' : 'Add to reading list'}
              </button>
              <Link className="button button-outline detail-cta" to="/">Keep browsing <span aria-hidden="true">→</span></Link>
            </div>
          </article>
        </div>
      </main>

      <footer className="site-footer">
        <Link className="brand footer-brand" to="/"><span className="brand-mark" aria-hidden="true">O</span><span>open<span className="brand-light">shelf</span></span></Link>
        <p>Made for readers, by readers.</p>
        <Link to="/">Back to catalog ↑</Link>
      </footer>
    </div>
  );
}
