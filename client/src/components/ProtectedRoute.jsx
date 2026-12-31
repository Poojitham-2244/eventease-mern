import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'white' }}>
        <div className="loading" style={{ width: '40px', height: '40px', borderWidth: '4px' }}></div>
        <p style={{ marginTop: '15px', fontSize: '18px' }}>Loading session...</p>
      </div>
    );
  }

  // If not logged in, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If admin permission is required but user is not admin
  if (adminOnly && !isAdmin) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '60px' }}>
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🚫</div>
          <h2 style={{ color: '#c0392b' }}>Access Denied</h2>
          <p style={{ color: '#666', margin: '15px 0' }}>
            You do not have administrative privileges to access this page.
          </p>
          <a href="/dashboard" className="btn" style={{ display: 'inline-block', width: 'auto' }}>
            Go to User Dashboard
          </a>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
