import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import PropertyListPage from './pages/PropertyListPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import UserProfilePage from './pages/UserProfilePage';
import SavedPropertiesPage from './pages/SavedPropertiesPage';
import ChatPage from './pages/ChatPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProperties from './pages/admin/AdminProperties';
import AdminInquiries from './pages/admin/AdminInquiries';
import MainAdminDashboard from './pages/admin/MainAdminDashboard';
import AdminManagement from './pages/admin/AdminManagement';

import { useAuth } from './hooks/useAuth';

// Route guards
const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div style={{ padding: '60px', textAlign: 'center' }}>Authenticating admin session...</div>;
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

const ProtectedMainAdminRoute = ({ children }) => {
  const { isAuthenticated, isMainAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div style={{ padding: '60px', textAlign: 'center' }}>Authenticating main admin session...</div>;
  if (!isAuthenticated || !isMainAdmin) {
    return <Navigate to="/admin" state={{ from: location }} replace />;
  }
  return children;
};

const ProtectedUserRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div style={{ padding: '60px', textAlign: 'center' }}>Verifying session...</div>;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="app-container">
      <Navigation />
      <main className="main-content">
        <Routes>
          {/* Public Visitor Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/properties" element={<PropertyListPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/chat" element={<ChatPage />} />

          {/* User Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedUserRoute>
                <UserProfilePage />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedUserRoute>
                <SavedPropertiesPage />
              </ProtectedUserRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <ProtectedAdminRoute>
                <AdminProperties />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/inquiries"
            element={
              <ProtectedAdminRoute>
                <AdminInquiries />
              </ProtectedAdminRoute>
            }
          />

          {/* Main Admin Routes (Full Website Control) */}
          <Route
            path="/admin/main"
            element={
              <ProtectedMainAdminRoute>
                <MainAdminDashboard />
              </ProtectedMainAdminRoute>
            }
          />
          <Route
            path="/admin/management"
            element={
              <ProtectedMainAdminRoute>
                <AdminManagement />
              </ProtectedMainAdminRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Floating Chat Widget on public pages */}
      {!isAdminRoute && location.pathname !== '/chat' && !location.pathname.startsWith('/properties/') && (
        <ChatWidget />
      )}

      <Footer />
    </div>
  );
}

export default App;

