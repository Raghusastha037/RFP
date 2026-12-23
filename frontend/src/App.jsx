import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import TopBar from './components/TopBar';
import { AuthProvider, useAuth } from './context/AuthContext';
import ComingSoonPage from './pages/ComingSoonPage';
import LoginPage from './pages/LoginPage';

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main>
        <section className="card glass">
          <p className="sub">Loading...</p>
        </section>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main>
      <TopBar />
      <Outlet />
    </main>
  );
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedLayout />}>
          <Route
            path="/rfps"
            element={<ComingSoonPage eyebrow="New-business" title="RFPs" showHealth />}
          />
          <Route
            path="/brain"
            element={<ComingSoonPage eyebrow="Agency Brain" title="Brain" />}
          />
          <Route
            path="/files"
            element={<ComingSoonPage eyebrow="Agency Brain · Files" title="Files" />}
          />
          <Route path="/" element={<Navigate to="/rfps" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/rfps" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default AppRoutes;
