import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiErrorMessage } from '../api.js';
import BookGrid from '../components/BookGrid.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SearchBar from '../components/SearchBar.jsx';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genresError, setGenresError] = useState('');
  const [genreRetry, setGenreRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setGenresLoading(true);
    setGenresError('');

    api.get('/genres', { signal: controller.signal })
      .then((response) => setGenres(Array.isArray(response.data) ? response.data : []))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') {
          setGenresError(getApiErrorMessage(requestError, 'We could not load the genres.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setGenresLoading(false);
      });

    return () => controller.abort();
  }, [genreRetry]);

  const handleSearch = useCallback((nextSearch) => {
    setSearch(nextSearch);
    setPage(1);
  }, []);

  const handleGenreChange = (nextGenreId) => {
    setGenreId(nextGenreId);
    setPage(1);
  };

  return (
    <div className="site-shell">
      <header className="site-header" id="top">
        <Link className="brand" to="/" aria-label="OpenShelf home">
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>open<span className="brand-light">shelf</span></span>
        </Link>
        <div className="header-note"><span className="status-dot" /> Your neighborhood library, online</div>
        <a className="header-link" href="#catalog">Explore books <span aria-hidden="true">↓</span></a>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> THE LIBRARY CATALOG</p>
            <h1>Find your next<br /><em>favorite</em> story.</h1>
            <p className="hero-description">
              A good book has a way of finding you. Browse the shelves, follow a curiosity, and see where the story goes.
            </p>
            <a className="hero-cta" href="#catalog">Browse the collection <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-art" aria-label="Illustration of a stack of books" role="img">
            <div className="art-sun" />
            <div className="art-shelf shelf-back" />
            <div className="art-book art-book-one"><span>THE<br />WILD<br />PLACES</span><i /></div>
            <div className="art-book art-book-two"><span>NOTES<br />FROM A<br />SMALL ISLAND</span><i /></div>
            <div className="art-book art-book-three"><span>FIELD<br />GUIDE<br />TO WONDER</span><i /></div>
            <div className="art-book art-book-four"><span>THE<br />LONG<br />WAY HOME</span><i /></div>
            <div className="art-shelf shelf-front" />
            <span className="art-caption">A world between the covers</span>
          </div>
          <div className="hero-bottomline"><span>READ A LITTLE. FEEL A LOT.</span><span>EST. FOR THE CURIOUS</span></div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> THE COLLECTION</p>
              <h2>On the shelves</h2>
            </div>
            <p className="catalog-intro">Stories worth staying up for.<br />Find one that feels like yours.</p>
          </div>

          <div className="catalog-toolbar">
            <SearchBar onSearch={handleSearch} />
            <GenreFilter
              genres={genres}
              value={genreId}
              onChange={handleGenreChange}
              loading={genresLoading}
              error={genresError}
            />
          </div>

          {genresError && (
            <div className="inline-error" role="alert">
              <span>{genresError}</span>
              <button className="text-button" onClick={() => setGenreRetry((count) => count + 1)}>Retry</button>
            </div>
          )}

          <BookGrid genreId={genreId} search={search} page={page} onPageChange={setPage} />
        </section>
      </main>

      <footer className="site-footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>open<span className="brand-light">shelf</span></span>
        </Link>
        <p>Made for readers, by readers.</p>
        <a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top ↑</a>
      </footer>
    </div>
  );
}
