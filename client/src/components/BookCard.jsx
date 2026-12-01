import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverColors = ['#284f47', '#a74f38', '#374a72', '#796136', '#6a435d'];

export default function BookCard({ book }) {
  const color = coverColors[book.genreId % coverColors.length];
  const { addBook, removeBook, isInReadingList } = useReadingList();
  const isSaved = isInReadingList(book.id);

  return (
    <article className="book-card">
      <Link
        className="book-card-link"
        to={`/books/${book.id}`}
        aria-label={`View ${book.title} by ${book.author}`}
      >
        <div className="book-cover" style={{ '--cover-color': color }}>
          <span className="cover-genre">{book.genre?.name ?? 'Library pick'}</span>
          <span className="cover-title">{book.title}</span>
          <span className="cover-rule" />
          <span className="cover-author">{book.author}</span>
          <span className="cover-seal" aria-hidden="true">OS</span>
        </div>
        <div className="book-card-copy">
          <div className="book-card-title-row">
            <h3>{book.title}</h3>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </div>
          <p className="book-author">{book.author}</p>
          <div className="book-card-meta">
            <span>{book.genre?.name ?? 'Uncategorized'}</span>
            <span>{book.availableCopies} of {book.totalCopies} available</span>
          </div>
        </div>
      </Link>
      <div className="book-card-actions">
        <button
          className="text-button"
          onClick={() => isSaved ? removeBook(book.id) : addBook(book)}
          aria-label={`${isSaved ? 'Remove' : 'Add'} ${book.title} ${isSaved ? 'from' : 'to'} your reading list`}
        >
          {isSaved ? '✓ Saved · Remove' : '+ Add to reading list'}
        </button>
      </div>
    </article>
  );
}
