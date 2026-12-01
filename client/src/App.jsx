import { Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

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
    <AuthProvider>
      <ReadingListProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/spaces/book" element={
            <ProtectedRoute><SpaceBookingPage /></ProtectedRoute>
          } />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </ReadingListProvider>
    </AuthProvider>
  );
}
