import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth.js';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { DashboardLayout } from './layouts/DashboardLayout.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ReadingsPage } from './pages/ReadingsPage.jsx';
import { AddReadingPage } from './pages/AddReadingPage.jsx';
import { EditReadingPage } from './pages/EditReadingPage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';
import { AccountPage } from './pages/AccountPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export function App() {
  return (
    <Routes>
      {/* Public authentication routes */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        }
      />

      {/* Protected application routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="/readings" element={<ReadingsPage />} />
          <Route path="/readings/new" element={<AddReadingPage />} />
          <Route path="/readings/:id/edit" element={<EditReadingPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
