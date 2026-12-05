import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import { ScrollProgressBar, PageTransition } from './components/MotionPrimitives';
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
    <MotionConfig reducedMotion="user">
      <div className="app-container">
        <ScrollProgressBar />
        <Navigation />
        <main className="main-content">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              {/* Public Visitor Routes */}
              <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
              <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
              <Route path="/properties" element={<PageTransition><PropertyListPage /></PageTransition>} />
              <Route path="/properties/:id" element={<PageTransition><PropertyDetailPage /></PageTransition>} />
              <Route path="/chat" element={<PageTransition><ChatPage /></PageTransition>} />

              {/* User Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedUserRoute>
                    <PageTransition><UserProfilePage /></PageTransition>
                  </ProtectedUserRoute>
                }
              />
              <Route
                path="/saved"
                element={
                  <ProtectedUserRoute>
                    <PageTransition><SavedPropertiesPage /></PageTransition>
                  </ProtectedUserRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <PageTransition><AdminDashboard /></PageTransition>
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/properties"
                element={
                  <ProtectedAdminRoute>
                    <PageTransition><AdminProperties /></PageTransition>
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/inquiries"
                element={
                  <ProtectedAdminRoute>
                    <PageTransition><AdminInquiries /></PageTransition>
                  </ProtectedAdminRoute>
                }
              />

              {/* Main Admin Routes (Full Website Control) */}
              <Route
                path="/admin/main"
                element={
                  <ProtectedMainAdminRoute>
                    <PageTransition><MainAdminDashboard /></PageTransition>
                  </ProtectedMainAdminRoute>
                }
              />
              <Route
                path="/admin/management"
                element={
                  <ProtectedMainAdminRoute>
                    <PageTransition><AdminManagement /></PageTransition>
                  </ProtectedMainAdminRoute>
                }
              />

              {/* 404 Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>

        {/* Floating Chatbot Widget on public pages */}
        {!isAdminRoute && location.pathname !== '/chat' && !location.pathname.startsWith('/properties/') && (
          <ChatWidget />
        )}

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
