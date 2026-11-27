import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => onSearch(query.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [query, onSearch]);

  return (
    <label className="search-box">
      <span className="sr-only">Search books by title or author</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="search-icon">
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </svg>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by title or author..."
        autoComplete="off"
      />
      <span className="search-hint">LIVE</span>
    </label>
  );
}
