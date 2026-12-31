import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventService, statsService } from '../services/api';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({ events: 0, users: 0, registrations: 0 });
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [eventRes, statsRes] = await Promise.all([
          eventService.getAllEvents(),
          statsService.getStats()
        ]);

        if (eventRes?.data) {
          setEvents(eventRes.data.slice(0, 6)); // Top upcoming events
        }
        if (statsRes?.data) {
          setStats(statsRes.data);
        }
      } catch (err) {
        console.error('Error fetching landing page data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="page-fade-in">
      {/* Hero Section */}
      <section className="hero">
        <h1>✨ Discover & Experience Amazing Events</h1>
        <p>
          EventEase connects you with industry summits, workshops, cultural concerts, and community meetups.
          Experience effortless event discovery, instant registration, and smart management.
        </p>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/events" className="cta-button">
            Browse All Events
          </Link>
          {!isAuthenticated ? (
            <Link to="/login" className="cta-button" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
              Join EventEase
            </Link>
          ) : (
            <Link
              to={isAdmin ? '/admin' : '/dashboard'}
              className="cta-button"
              style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}
            >
              My Dashboard
            </Link>
          )}
        </div>
      </section>

      <div className="container">
        {/* Dynamic Stats Strip */}
        <div className="stats">
          <div className="stat">
            <h3>Active Events</h3>
            <p>{stats.events || events.length}</p>
          </div>
          <div className="stat">
            <h3>Registered Members</h3>
            <p>{stats.users || 1}</p>
          </div>
          <div className="stat">
            <h3>Total Bookings</h3>
            <p>{stats.registrations || 0}</p>
          </div>
          <div className="stat">
            <h3>Verified Venues</h3>
            <p>100%</p>
          </div>
        </div>

        {/* Featured Upcoming Events */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
            <h2 style={{ color: '#2c3e50', fontSize: '1.8rem' }}>🔥 Featured Upcoming Events</h2>
            <Link to="/events" className="nav-btn" style={{ textDecoration: 'none' }}>
              View All Events →
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="loading" style={{ width: '30px', height: '30px' }}></div>
              <p style={{ marginTop: '10px', color: '#7f8c8d' }}>Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
              <div style={{ fontSize: '3rem' }}>🎭</div>
              <h3>No events available right now</h3>
              <p>Check back soon for exciting upcoming sessions!</p>
            </div>
          ) : (
            <div className="events-grid">
              {events.map((event) => (
                <EventCard key={event._id || event.id} event={event} />
              ))}
            </div>
          )}
        </div>

        {/* Value Proposition Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div className="card" style={{ textAlign: 'center', margin: 0 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🎯</div>
            <h3 style={{ color: '#4e54c8', marginBottom: '8px' }}>Smart Filtering</h3>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Quickly find conferences, coding workshops, and music festivals by category and search keywords.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', margin: 0 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>💳</div>
            <h3 style={{ color: '#4e54c8', marginBottom: '8px' }}>Instant UPI Checkout</h3>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Scan the dynamic UPI QR code with GPay, PhonePe, or Paytm for fast, transparent verification.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', margin: 0 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📊</div>
            <h3 style={{ color: '#4e54c8', marginBottom: '8px' }}>Admin Analytics</h3>
            <p style={{ color: '#666', fontSize: '14px' }}>
              Comprehensive real-time tracking of participants, ticket sales, capacities, and event schedules.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
