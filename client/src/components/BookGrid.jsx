import { useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '../api.js';
import BookCard from './BookCard.jsx';

const PAGE_SIZE = 12;

function BookCardSkeleton() {
  return (
    <div className="book-card skeleton-card" aria-hidden="true">
      <div className="skeleton-cover" />
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line skeleton-author" />
      <div className="skeleton-line skeleton-meta" />
    </div>
  );
}

export default function BookGrid({ genreId, search, page, onPageChange }) {
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    api.get('/books', {
      params: {
        ...(genreId ? { genreId } : {}),
        ...(search ? { search } : {}),
        page,
        limit: PAGE_SIZE,
      },
      signal: controller.signal,
    })
      .then((response) => {
        const result = response.data;
        setBooks(Array.isArray(result.data) ? result.data : []);
        setPagination(result.pagination ?? { page, total: result.data?.length ?? 0, totalPages: 1 });
      })
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') {
          setError(getApiErrorMessage(requestError, 'We could not load the catalog.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [genreId, search, page, retryCount]);

  if (loading) {
    return (
      <section className="book-grid loading-grid" aria-label="Loading books" aria-busy="true">
        {Array.from({ length: 8 }, (_, index) => <BookCardSkeleton key={index} />)}
      </section>
    );
  }

  if (error) {
    return (
      <div className="state-panel error-panel" role="alert">
        <span className="state-icon" aria-hidden="true">!</span>
        <h2>We couldn’t load the books</h2>
        <p>{error}</p>
        <button className="button button-dark" onClick={() => setRetryCount((count) => count + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="state-panel empty-panel">
        <span className="state-icon" aria-hidden="true">⌕</span>
        <h2>No books found</h2>
        <p>Try a different title, author, or genre.</p>
      </div>
    );
  }

  return (
    <>
      <section className="book-grid" aria-label="Book catalog">
        {books.map((book) => <BookCard key={book.id} book={book} />)}
      </section>
      {pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Book pages">
          <button
            className="button button-outline"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            ← Previous
          </button>
          <span>Page <strong>{page}</strong> of {pagination.totalPages}</span>
          <button
            className="button button-outline"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pagination.totalPages}
          >
            Next →
          </button>
        </nav>
      )}
    </>
  );
}
