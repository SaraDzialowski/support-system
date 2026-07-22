import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { NlQueryPage } from './pages/NlQueryPage';
import { SavedQueriesPage } from './pages/SavedQueriesPage';
import { SearchPage } from './pages/SearchPage';

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/saved-queries" element={<SavedQueriesPage />} />
        <Route path="/nl-query" element={<NlQueryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
