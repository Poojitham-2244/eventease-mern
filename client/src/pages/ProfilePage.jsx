import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    password: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone
      };

      if (formData.password.trim() !== '') {
        payload.password = formData.password;
      }

      const res = await authService.updateProfile(payload);

      if (res?.status === 'success' || res?.user) {
        updateUser(res.user);
        setMessage({ type: 'success', text: '✅ Profile updated successfully!' });
        setFormData((prev) => ({ ...prev, password: '' }));
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-fade-in" style={{ padding: '30px 15px' }}>
      <div className="container" style={{ maxWidth: '650px' }}>
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '25px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '10px' }}>👤</div>
            <h2 style={{ color: '#2c3e50' }}>Manage Account Profile</h2>
            <p style={{ color: '#7f8c8d', fontSize: '14px' }}>
              Update your personal details and account preferences
            </p>
          </div>

          {message.text && (
            <div className={`message-box ${message.type === 'error' ? 'message-error' : 'message-success'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Email Address (Read Only)</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                style={{ background: '#f1f2f6', color: '#7f8c8d', cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label>Role</label>
              <input
                type="text"
                value={user?.role?.toUpperCase() || 'USER'}
                disabled
                style={{ background: '#f1f2f6', color: '#7f8c8d', cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter 10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>New Password (Leave blank to keep unchanged)</label>
              <input
                type="password"
                name="password"
                placeholder="Enter new password (optional)"
                minLength={6}
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
