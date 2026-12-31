import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <Link to="/" className="logo">
        ✨ EventEase
      </Link>

      <div className="nav-links">
        {/* Public Links */}
        <Link to="/" className="nav-btn nav-btn-outline">
          Home
        </Link>
        <Link to="/events" className="nav-btn nav-btn-outline">
          Explore Events
        </Link>

        {isAuthenticated ? (
          <>
            {/* User or Admin welcome info */}
            <span style={{ marginRight: '5px', fontWeight: 600, color: '#ecf0f1', fontSize: '14px' }}>
              Welcome, {user?.name}!
            </span>

            {isAdmin && <span className="admin-badge">ADMIN</span>}

            {/* Admin specific navigation */}
            {isAdmin ? (
              <>
                <Link to="/admin" className="nav-btn">
                  Dashboard
                </Link>
                <Link to="/admin/add-event" className="nav-btn">
                  ➕ Add Event
                </Link>
              </>
            ) : (
              /* Regular user navigation */
              <Link to="/dashboard" className="nav-btn">
                My Dashboard
              </Link>
            )}

            <Link to="/profile" className="nav-btn nav-btn-outline">
              Profile
            </Link>

            <button onClick={handleLogout} className="nav-btn" style={{ background: '#e74c3c' }}>
              Logout
            </button>
          </>
        ) : (
          /* Guest navigation */
          <Link to="/login" className="nav-btn">
            Login / Sign Up
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
