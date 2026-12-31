import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService } from '../services/api';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await eventService.getEventById(id);
        if (res?.data) {
          setEvent(res.data);
        } else {
          setErrorMsg('Event not found.');
        }
      } catch (err) {
        console.error('Error fetching event details:', err);
        setErrorMsg('Failed to load event details.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleRegister = () => {
    localStorage.setItem('selectedEventId', event._id || event.id);
    navigate(`/register/${event._id || event.id}`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'white' }}>
        <div className="loading" style={{ width: '40px', height: '40px' }}></div>
        <p style={{ marginTop: '15px' }}>Loading event details...</p>
      </div>
    );
  }

  if (errorMsg || !event) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '60px' }}>
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h2>⚠️ {errorMsg || 'Event Not Found'}</h2>
          <Link to="/events" className="btn" style={{ marginTop: '20px', display: 'inline-block' }}>
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-fade-in" style={{ padding: '30px 15px' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div className="card">
          {/* Header image/banner */}
          <div
            className="event-image"
            style={{
              height: '240px',
              borderRadius: '15px',
              marginBottom: '25px',
              fontSize: '32px'
            }}
          >
            <span>{event.title}</span>
            <span className="event-category-badge" style={{ fontSize: '13px', padding: '6px 15px' }}>
              {event.category || 'General'}
            </span>
          </div>

          <h1 style={{ color: '#2c3e50', fontSize: '2.2rem', marginBottom: '15px' }}>
            {event.title}
          </h1>

          {/* Quick info grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px',
              padding: '20px',
              background: '#f8f9fe',
              borderRadius: '15px',
              marginBottom: '25px'
            }}
          >
            <div>
              <span style={{ fontSize: '13px', color: '#7f8c8d', textTransform: 'uppercase', fontWeight: 600 }}>
                📅 Date & Time
              </span>
              <div style={{ fontWeight: 700, color: '#2c3e50', marginTop: '4px' }}>
                {event.date || event.event_date} {event.time && `at ${event.time}`}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '13px', color: '#7f8c8d', textTransform: 'uppercase', fontWeight: 600 }}>
                📍 Venue / Location
              </span>
              <div style={{ fontWeight: 700, color: '#2c3e50', marginTop: '4px' }}>
                {event.venue || event.location}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '13px', color: '#7f8c8d', textTransform: 'uppercase', fontWeight: 600 }}>
                🎟️ Ticket Price
              </span>
              <div style={{ fontWeight: 800, color: '#27ae60', fontSize: '1.25rem', marginTop: '2px' }}>
                {event.price > 0 ? `₹${event.price}` : 'Free Entry'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '13px', color: '#7f8c8d', textTransform: 'uppercase', fontWeight: 600 }}>
                👥 Capacity
              </span>
              <div style={{ fontWeight: 700, color: '#2c3e50', marginTop: '4px' }}>
                {event.capacity || 100} Seats
              </div>
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ color: '#4e54c8', marginBottom: '10px' }}>About This Event</h3>
            <p style={{ color: '#555', fontSize: '16px', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
              {event.description}
            </p>
          </div>

          {/* Location coordinates if present */}
          {event.latitude && event.longitude && (
            <div style={{ marginBottom: '25px', padding: '15px', background: '#eef2ff', borderRadius: '10px' }}>
              <strong>🌐 Geographic Coordinates:</strong> Lat {event.latitude}, Lng {event.longitude}
            </div>
          )}

          {/* Call to action buttons */}
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <button
              className="register-btn"
              style={{ flex: 2, padding: '15px', fontSize: '16px' }}
              onClick={handleRegister}
            >
              Register for this Event
            </button>
            <button
              className="nav-btn nav-btn-outline"
              style={{ flex: 1, padding: '15px', textAlign: 'center', color: '#4e54c8', borderColor: '#4e54c8' }}
              onClick={() => navigate('/events')}
            >
              Browse More Events
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
