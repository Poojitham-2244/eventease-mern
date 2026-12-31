import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';
import RegisterEvent from './pages/RegisterEvent';
import PaymentPage from './pages/PaymentPage';
import BrowseEventsPage from './pages/BrowseEventsPage';
import EventDetails from './pages/EventDetails';
import ProfilePage from './pages/ProfilePage';

// Import Global Stylesheet (preserving original design & gradients)
import './styles/style.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-layout">
          {/* Top navigation header */}
          <Navbar />

          {/* Route configurations */}
          <main>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/events" element={<BrowseEventsPage />} />
              <Route path="/events/:id" element={<EventDetails />} />

              {/* Authentication Routes (recreates index.html & authentication.html) */}
              <Route path="/login" element={<AuthPage />} />
              <Route path="/signup" element={<AuthPage />} />
              <Route path="/index.html" element={<AuthPage />} />
              <Route path="/authentication.html" element={<AuthPage />} />

              {/* Event Registration & Payment */}
              <Route path="/register" element={<RegisterEvent />} />
              <Route path="/register/:eventId" element={<RegisterEvent />} />
              <Route path="/register_event.html" element={<RegisterEvent />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/payment.html" element={<PaymentPage />} />

              {/* User Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/user_dashboard.html"
                element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin_dashboard.html"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/add-event"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AddEvent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/add_event.html"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AddEvent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/edit-event/:id"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <EditEvent />
                  </ProtectedRoute>
                }
              />

              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
