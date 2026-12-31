import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'signup'

  // Form states
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    role: 'user'
  });

  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Handle Login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const loggedUser = await login(loginData);
      setSuccessMsg('✅ Login successful! Redirecting...');

      setTimeout(() => {
        if (loggedUser.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, 600);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password!');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Signup submission
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const registeredUser = await register(signupData);
      setSuccessMsg('✅ Signup successful! Redirecting to your dashboard...');

      setTimeout(() => {
        if (registeredUser.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }, 700);
    } catch (err) {
      setErrorMsg(err.message || 'Error creating account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-fade-in">
      <div className="container">
        <div className="auth-container">
          <div className="card">
            {/* Tabs matching original design */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={`auth-tab ${activeTab === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('signup');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
              >
                Sign Up
              </button>
            </div>

            {/* Notification messages */}
            {errorMsg && (
              <div className="message-box message-error">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="message-box message-success">
                {successMsg}
              </div>
            )}

            {/* Login Form */}
            {activeTab === 'login' && (
              <div id="loginForm">
                <h2 style={{ marginBottom: '25px', color: '#2c3e50' }}>Welcome Back!</h2>
                <form onSubmit={handleLoginSubmit}>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      required
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      name="password"
                      placeholder="Enter your password"
                      required
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Role</label>
                    <select
                      name="role"
                      required
                      value={loginData.role}
                      onChange={(e) => setLoginData({ ...loginData, role: e.target.value })}
                    >
                      <option value="" disabled>Select Role</option>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <button type="submit" className="btn" disabled={submitting}>
                    {submitting ? 'Logging in...' : 'Login'}
                  </button>
                </form>

                <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#7f8c8d' }}>
                  <span>Demo Admin: <strong>admin@eventease.com</strong> / <strong>admin123</strong></span>
                  <br />
                  <span>Demo User: <strong>user@eventease.com</strong> / <strong>user123</strong></span>
                </div>
              </div>
            )}

            {/* Signup Form */}
            {activeTab === 'signup' && (
              <div id="signupForm">
                <h2 style={{ marginBottom: '25px', color: '#2c3e50' }}>Create Account</h2>
                <form onSubmit={handleSignupSubmit}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      required
                      value={signupData.name}
                      onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      required
                      value={signupData.email}
                      onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      name="password"
                      placeholder="Create a password (min 6 characters)"
                      required
                      minLength={6}
                      value={signupData.password}
                      onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Role</label>
                    <select
                      name="role"
                      required
                      value={signupData.role}
                      onChange={(e) => setSignupData({ ...signupData, role: e.target.value })}
                    >
                      <option value="" disabled>Select Role</option>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <button type="submit" className="btn" disabled={submitting}>
                    {submitting ? 'Creating Account...' : 'Create Account'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
