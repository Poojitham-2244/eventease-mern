import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventService, registrationService, statsService } from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();

  // State
  const [activeTab, setActiveTab] = useState('events'); // 'events' or 'participants'
  const [stats, setStats] = useState({
    events: 0,
    users: 0,
    registrations: 0,
    pendingVerifications: 0,
    totalRevenue: 0
  });
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Load stats, events, and registrations
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, eventsRes, regRes] = await Promise.all([
        statsService.getStats(),
        eventService.getAllEvents(),
        registrationService.getAllRegistrations()
      ]);

      if (statsRes?.data) setStats(statsRes.data);
      if (eventsRes?.data) setEvents(eventsRes.data);
      if (regRes?.data) setRegistrations(regRes.data);
    } catch (err) {
      console.error('Error loading admin dashboard data:', err);
      setMessage({ type: 'error', text: 'Failed to load dashboard data from server.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Delete event
  const handleDeleteEvent = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete event "${title}"? This will also remove associated participant registrations.`)) {
      return;
    }

    try {
      await eventService.deleteEvent(id);
      setMessage({ type: 'success', text: `Event "${title}" deleted successfully!` });
      fetchDashboardData();
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to delete event.' });
    }
  };

  // Delete / cancel registration
  const handleDeleteRegistration = async (id, participantName) => {
    if (!window.confirm(`Are you sure you want to remove the registration for ${participantName}?`)) {
      return;
    }

    try {
      await registrationService.cancelRegistration(id);
      setMessage({ type: 'success', text: `Registration for ${participantName} cancelled successfully.` });
      fetchDashboardData();
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to cancel registration.' });
    }
  };

  return (
    <div className="page-fade-in" style={{ padding: '20px 0' }}>
      <div className="container">
        {/* Header Bar with Add Event Button */}
        <div className="header-bar">
          <h1>Admin Dashboard - EventEase</h1>
          <Link to="/admin/add-event" className="add-btn">
            <span>➕</span> ADD NEW EVENT
          </Link>
        </div>

        {/* Status notification */}
        {message.text && (
          <div className={`message-box ${message.type === 'error' ? 'message-error' : 'message-success'}`}>
            {message.text}
            <button
              onClick={() => setMessage({ type: '', text: '' })}
              style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ×
            </button>
          </div>
        )}

        {/* Dashboard Stats */}
        <div className="stats">
          <div className="stat">
            <h3>Total Events</h3>
            <p id="adminTotalEvents">{stats.events}</p>
          </div>
          <div className="stat">
            <h3>Total Users</h3>
            <p id="adminTotalUsers">{stats.users}</p>
          </div>
          <div className="stat">
            <h3>Total Registrations</h3>
            <p id="adminTotalRegistrations">{stats.registrations}</p>
          </div>
          <div className="stat">
            <h3>Pending Verifications</h3>
            <p id="adminPendingVerifications">{stats.pendingVerifications}</p>
          </div>
          <div className="stat">
            <h3>Total Revenue</h3>
            <p style={{ fontSize: '2.2rem' }}>₹{stats.totalRevenue || 0}</p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="auth-tabs" style={{ maxWidth: '400px', margin: '0 auto 25px auto' }}>
          <button
            className={`auth-tab ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            🎪 Events Management ({events.length})
          </button>
          <button
            className={`auth-tab ${activeTab === 'participants' ? 'active' : ''}`}
            onClick={() => setActiveTab('participants')}
          >
            👥 Participants ({registrations.length})
          </button>
        </div>

        {/* Tab 1: Events Management */}
        {activeTab === 'events' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: '#2c3e50', fontSize: '1.6rem' }}>Event List</h2>
              <span style={{ color: '#7f8c8d', fontSize: '14px' }}>
                Total: <strong>{events.length}</strong> events recorded
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="loading" style={{ width: '30px', height: '30px' }}></div>
                <p style={{ marginTop: '10px', color: '#7f8c8d' }}>Loading events...</p>
              </div>
            ) : events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🎭</div>
                <h3>No events created yet</h3>
                <p>Click "Add New Event" to publish your first event!</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Date & Time</th>
                      <th>Venue</th>
                      <th>Price</th>
                      <th>Capacity</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody id="adminEventsTable">
                    {events.map((event) => (
                      <tr key={event._id || event.id}>
                        <td style={{ fontWeight: 600, color: '#2c3e50' }}>{event.title}</td>
                        <td>
                          <span className="event-category-badge" style={{ position: 'static', background: '#4e54c8' }}>
                            {event.category || 'General'}
                          </span>
                        </td>
                        <td>
                          {event.date || event.event_date}
                          {event.time && <div style={{ fontSize: '12px', color: '#7f8c8d' }}>{event.time}</div>}
                        </td>
                        <td>{event.venue || event.location || 'N/A'}</td>
                        <td style={{ fontWeight: 700, color: '#27ae60' }}>
                          {event.price > 0 ? `₹${event.price}` : 'Free'}
                        </td>
                        <td>{event.capacity || 'N/A'}</td>
                        <td>
                          <div className="action-btn-group">
                            <button
                              className="table-btn table-btn-edit"
                              onClick={() => navigate(`/admin/edit-event/${event._id || event.id}`)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="table-btn table-btn-delete"
                              onClick={() => handleDeleteEvent(event._id || event.id, event.title)}
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Participants Management */}
        {activeTab === 'participants' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: '#2c3e50', fontSize: '1.6rem' }}>Registered Participants</h2>
              <span style={{ color: '#7f8c8d', fontSize: '14px' }}>
                Total: <strong>{registrations.length}</strong> participants registered
              </span>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="loading"></div>
                <p style={{ marginTop: '10px', color: '#7f8c8d' }}>Loading registrations...</p>
              </div>
            ) : registrations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📋</div>
                <h3>No participant registrations recorded yet</h3>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Participant</th>
                      <th>Contact</th>
                      <th>Event</th>
                      <th>Org & Details</th>
                      <th>Special Requirements</th>
                      <th>Payment Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((reg) => (
                      <tr key={reg._id}>
                        <td>
                          <strong style={{ color: '#2c3e50' }}>{reg.name}</strong>
                          {reg.age && <div style={{ fontSize: '12px', color: '#7f8c8d' }}>Age: {reg.age}</div>}
                        </td>
                        <td>
                          <div>{reg.email}</div>
                          <div style={{ fontSize: '12.5px', color: '#7f8c8d' }}>📞 {reg.phone}</div>
                        </td>
                        <td style={{ fontWeight: 600, color: '#4e54c8' }}>
                          {reg.event?.title || 'Unknown Event'}
                        </td>
                        <td>{reg.organization || 'Individual'}</td>
                        <td style={{ maxWidth: '200px', fontSize: '13px', color: '#666' }}>
                          {reg.requirements || 'None'}
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              reg.paymentStatus === 'Completed'
                                ? 'status-verified'
                                : reg.paymentStatus === 'Free'
                                ? 'status-free'
                                : 'status-pending'
                            }`}
                          >
                            {reg.paymentStatus === 'Completed' ? '✓ Paid' : reg.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            className="table-btn table-btn-delete"
                            onClick={() => handleDeleteRegistration(reg._id, reg.name)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
