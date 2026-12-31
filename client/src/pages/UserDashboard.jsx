import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService, registrationService } from '../services/api';
import EventCard from '../components/EventCard';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingRegistrations, setLoadingRegistrations] = useState(true);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [notification, setNotification] = useState({ type: '', message: '' });

  const categories = ['All', 'Conference', 'Workshop', 'Concert', 'Seminar', 'Meetup'];

  // Load events
  const loadAvailableEvents = async () => {
    try {
      setLoadingEvents(true);
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchTerm.trim() !== '') params.search = searchTerm.trim();

      const res = await eventService.getAllEvents(params);
      if (res && res.data) {
        setEvents(res.data);
      }
    } catch (error) {
      console.error('Error loading events:', error);
      setNotification({ type: 'error', message: 'Unable to load events from server.' });
    } finally {
      setLoadingEvents(false);
    }
  };

  // Load user's registrations
  const loadMyRegistrations = async () => {
    try {
      setLoadingRegistrations(true);
      const res = await registrationService.getMyRegistrations();
      if (res && res.data) {
        setMyRegistrations(res.data);
      }
    } catch (error) {
      console.error('Error loading my registrations:', error);
    } finally {
      setLoadingRegistrations(false);
    }
  };

  useEffect(() => {
    loadAvailableEvents();
  }, [selectedCategory, searchTerm]);

  useEffect(() => {
    loadMyRegistrations();
  }, []);

  // Handle registration click
  const handleRegister = (event) => {
    localStorage.setItem('selectedEventId', event._id || event.id);
    navigate(`/register/${event._id || event.id}`);
  };

  // Cancel registration
  const handleCancelRegistration = async (registrationId) => {
    if (!window.confirm('Are you sure you want to cancel this event registration?')) {
      return;
    }

    try {
      await registrationService.cancelRegistration(registrationId);
      setNotification({ type: 'success', message: 'Registration cancelled successfully.' });
      loadMyRegistrations();
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to cancel registration.' });
    }
  };

  // Check if user already registered for a specific event
  const isUserRegisteredFor = (eventId) => {
    return myRegistrations.some((reg) => reg.event?._id === eventId || reg.event === eventId);
  };

  return (
    <div className="page-fade-in">
      <div className="container">
        {/* Welcome Banner */}
        <div style={{ marginBottom: '25px', color: '#fff' }}>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '6px', fontWeight: 800 }}>
            🎉 Welcome back, {user?.name || 'Valued Member'}!
          </h1>
          <p style={{ opacity: 0.9, fontSize: '1.05rem' }}>
            Explore upcoming workshops, conferences, and festivals. Manage all your event passes in one place.
          </p>
        </div>

        {/* Notifications */}
        {notification.message && (
          <div className={`message-box ${notification.type === 'error' ? 'message-error' : 'message-success'}`}>
            {notification.message}
            <button
              onClick={() => setNotification({ type: '', message: '' })}
              style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ×
            </button>
          </div>
        )}

        {/* Card 1: Available Events */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
            <h2 style={{ color: '#2c3e50', fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🎪</span> Available Events
            </h2>
            <span style={{ color: '#7f8c8d', fontSize: '14px', fontWeight: 600 }}>
              Showing {events.length} event{events.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Search & Category Filter */}
          <div className="filter-search-container">
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search events by title, venue, or keyword..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="category-filter-group">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          {loadingEvents ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <div className="loading" style={{ width: '35px', height: '35px' }}></div>
              <p style={{ marginTop: '12px', color: '#7f8c8d' }}>Fetching events from MongoDB...</p>
            </div>
          ) : events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px', color: '#7f8c8d' }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🎭</div>
              <h3>No events available right now</h3>
              <p>Try clearing your search filter or check back later for new event announcements!</p>
            </div>
          ) : (
            <div className="events-grid" id="userEventsContainer">
              {events.map((event) => (
                <EventCard
                  key={event._id || event.id}
                  event={event}
                  onRegister={handleRegister}
                  isRegistered={isUserRegisteredFor(event._id || event.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Card 2: My Registrations */}
        <div className="card">
          <h2 style={{ marginBottom: '20px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📋</span> My Registrations & Bookings
          </h2>

          {loadingRegistrations ? (
            <div style={{ textAlign: 'center', padding: '30px' }}>
              <div className="loading"></div>
              <p style={{ marginTop: '10px', color: '#7f8c8d' }}>Loading your registered events...</p>
            </div>
          ) : myRegistrations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🎟️</div>
              <h3 style={{ color: '#2c3e50', marginBottom: '8px' }}>You haven't registered for any events yet</h3>
              <p>Browse through the available events above and click "Register Now" to book your spot.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Date & Time</th>
                    <th>Venue</th>
                    <th>Amount</th>
                    <th>Payment Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myRegistrations.map((reg) => (
                    <tr key={reg._id}>
                      <td style={{ fontWeight: 600, color: '#2c3e50' }}>
                        {reg.event?.title || 'Event Details'}
                        <div style={{ fontSize: '12px', color: '#7f8c8d', fontWeight: 'normal' }}>
                          Ref ID: {reg._id.substring(reg._id.length - 8).toUpperCase()}
                        </div>
                      </td>
                      <td>
                        {reg.event?.date || reg.event?.event_date || 'TBA'}
                        {reg.event?.time && ` (${reg.event.time})`}
                      </td>
                      <td>{reg.event?.venue || reg.event?.location || 'Main Venue'}</td>
                      <td style={{ fontWeight: 700, color: '#27ae60' }}>
                        {reg.event?.price > 0 ? `₹${reg.event.price}` : 'Free'}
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
                        <div className="action-btn-group">
                          {reg.paymentStatus === 'Pending' && reg.event?.price > 0 && (
                            <button
                              className="table-btn"
                              style={{ background: '#27ae60', color: 'white' }}
                              onClick={() => {
                                localStorage.setItem('selectedEventId', reg.event?._id);
                                localStorage.setItem('selectedRegistrationId', reg._id);
                                localStorage.setItem('selectedAmount', reg.event?.price);
                                navigate('/payment');
                              }}
                            >
                              💳 Pay Now
                            </button>
                          )}
                          <button
                            className="table-btn table-btn-delete"
                            onClick={() => handleCancelRegistration(reg._id)}
                          >
                            Cancel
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
      </div>
    </div>
  );
};

export default UserDashboard;
