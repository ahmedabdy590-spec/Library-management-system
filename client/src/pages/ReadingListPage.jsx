import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, clearList } = useReadingList();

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
            {readingList.map((book) => <BookCard key={book.id} book={book} />)}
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
