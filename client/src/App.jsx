import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';

function NotFoundPage() {
  return (
    <main className="state-panel not-found-page">
      <span className="eyebrow">404 · WRONG AISLE</span>
      <h1>This page isn’t on our shelves.</h1>
      <Link className="button button-dark" to="/">Return to the catalog</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/books/:id" element={<BookDetail />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
