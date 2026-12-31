import React from 'react';
import { useNavigate } from 'react-router-dom';

const EventCard = ({ event, onRegister, isRegistered }) => {
  const navigate = useNavigate();

  const handleRegisterClick = () => {
    if (onRegister) {
      onRegister(event);
    } else {
      localStorage.setItem('selectedEventId', event._id || event.id);
      navigate(`/register/${event._id || event.id}`);
    }
  };

  const handleDetailsClick = () => {
    navigate(`/events/${event._id || event.id}`);
  };

  // Category emoji helper
  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'conference': return '🎤';
      case 'workshop': return '💻';
      case 'concert': return '🎵';
      case 'seminar': return '📚';
      case 'meetup': return '🤝';
      default: return '🎪';
    }
  };

  return (
    <div className="event-card">
      <div className="event-image" onClick={handleDetailsClick} style={{ cursor: 'pointer' }}>
        <span>{getCategoryIcon(event.category)} {event.category || 'Event'}</span>
        <span className="event-category-badge">{event.category || 'General'}</span>
      </div>

      <div className="event-info">
        <h3 className="event-title" onClick={handleDetailsClick} style={{ cursor: 'pointer' }}>
          {event.title}
        </h3>
        
        <p className="event-desc">
          {event.description && event.description.length > 100
            ? `${event.description.substring(0, 100)}...`
            : event.description || 'No description provided.'}
        </p>

        <div className="event-meta">
          <strong>📅 Date:</strong> {event.date || event.event_date}
        </div>

        {event.time && (
          <div className="event-meta">
            <strong>⏰ Time:</strong> {event.time}
          </div>
        )}

        <div className="event-meta">
          <strong>📍 Venue:</strong> {event.venue || event.location || 'Location TBA'}
        </div>

        <div className="event-price">
          {event.price && Number(event.price) > 0 ? `₹${event.price}` : 'Free Entry'}
        </div>

        {isRegistered ? (
          <button className="register-btn registered" disabled>
            ✓ Already Registered
          </button>
        ) : (
          <button className="register-btn" onClick={handleRegisterClick}>
            Register Now
          </button>
        )}
      </div>
    </div>
  );
};

export default EventCard;
