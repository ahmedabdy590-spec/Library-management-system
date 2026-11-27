export default function GenreFilter({ genres, value, onChange, loading, error }) {
  return (
    <label className="genre-select-wrap">
      <span className="sr-only">Filter books by genre</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="filter-icon">
        <path d="M4 6h16M7 12h10m-7 6h4" />
      </svg>
      <select value={value} onChange={(event) => onChange(event.target.value)} disabled={loading || Boolean(error)}>
        <option value="">All genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="select-chevron">⌄</span>
    </label>
  );
}
