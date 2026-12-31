import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService, registrationService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RegisterEvent = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states prefilled with user info if logged in
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    age: '',
    organization: '',
    requirements: ''
  });

  // Resolve target event ID
  const targetId = eventId || localStorage.getItem('selectedEventId');

  useEffect(() => {
    if (!targetId) {
      setErrorMsg('No event selected. Please select an event from the dashboard.');
      setLoadingEvent(false);
      return;
    }

    const fetchEventDetails = async () => {
      try {
        setLoadingEvent(true);
        const res = await eventService.getEventById(targetId);
        if (res?.data) {
          setEvent(res.data);
        } else {
          setErrorMsg('Event not found.');
        }
      } catch (err) {
        console.error('Error loading event details:', err);
        setErrorMsg('Error loading event details.');
      } finally {
        setLoadingEvent(false);
      }
    };

    fetchEventDetails();
  }, [targetId]);

  // Update formData when user loads
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const cancelRegistration = () => {
    navigate('/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const payload = {
        event_id: targetId,
        ...formData
      };

      const res = await registrationService.registerForEvent(payload);

      if (res?.status === 'success' || res?.data) {
        const registration = res.data;

        // Save reference IDs for payment step
        localStorage.setItem('selectedEventId', targetId);
        localStorage.setItem('selectedRegistrationId', registration._id);
        localStorage.setItem('selectedAmount', event?.price || 0);

        // If ticket price is > 0, redirect to payment page
        if (event && Number(event.price) > 0) {
          alert('Registration successful! Redirecting to payment...');
          navigate('/payment');
        } else {
          // Free event
          alert('🎉 Free registration successful! Your seat has been reserved.');
          navigate('/dashboard');
        }
      } else {
        setErrorMsg(res?.message || 'Registration failed.');
      }
    } catch (err) {
      console.error('Registration submission error:', err);
      setErrorMsg(err.message || 'An error occurred while registering.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-fade-in" style={{ padding: '30px 15px' }}>
      <div className="modal-box" style={{ margin: '0 auto', display: 'block' }}>
        <button className="modal-close-btn" onClick={cancelRegistration} title="Close">
          &times;
        </button>

        <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>
          📝 Event Registration
        </h2>

        {errorMsg && <div className="message-box message-error">{errorMsg}</div>}

        {/* Selected Event Summary Box */}
        {loadingEvent ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div className="loading"></div>
            <p style={{ marginTop: '8px' }}>Loading event details...</p>
          </div>
        ) : event ? (
          <div
            className="card"
            style={{
              marginBottom: '20px',
              textAlign: 'center',
              padding: '18px',
              background: '#f8f9fe',
              border: '1.5px solid #667eea33'
            }}
          >
            <h3 style={{ color: '#4e54c8', marginBottom: '8px', fontSize: '1.25rem' }}>
              {event.title}
            </h3>
            <p style={{ margin: '4px 0', color: '#555' }}>
              <strong>📅 Date & Time:</strong> {event.date || event.event_date} {event.time ? `(${event.time})` : ''}
            </p>
            <p style={{ margin: '4px 0', color: '#555' }}>
              <strong>📍 Location:</strong> {event.venue || event.location}
            </p>
            <p style={{ margin: '6px 0 0 0', fontWeight: 700, color: '#27ae60', fontSize: '1.1rem' }}>
              Ticket Price: {event.price > 0 ? `₹${event.price}` : 'Free'}
            </p>
          </div>
        ) : null}

        {/* Registration Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="regName">Full Name *</label>
              <input
                type="text"
                id="regName"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Your full name"
              />
            </div>
            <div className="form-group">
              <label htmlFor="regEmail">Email Address *</label>
              <input
                type="email"
                id="regEmail"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="regPhone">Phone Number * (10 Digits)</label>
              <input
                type="tel"
                id="regPhone"
                name="phone"
                required
                pattern="[0-9]{10}"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9876543210"
              />
            </div>
            <div className="form-group">
              <label htmlFor="regAge">Age (16-100)</label>
              <input
                type="number"
                id="regAge"
                name="age"
                min="16"
                max="100"
                value={formData.age}
                onChange={handleChange}
                placeholder="Your age"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="regOrganization">Organization / Institution (Optional)</label>
            <input
              type="text"
              id="regOrganization"
              name="organization"
              value={formData.organization}
              onChange={handleChange}
              placeholder="Company, University, or Independent"
            />
          </div>

          <div className="form-group">
            <label htmlFor="regRequirements">Special Requirements / Notes</label>
            <textarea
              id="regRequirements"
              name="requirements"
              rows="3"
              value={formData.requirements}
              onChange={handleChange}
              placeholder="Dietary preferences, accessibility requirements, questions for speaker..."
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
            <button
              type="submit"
              className="btn"
              disabled={submitting || !event}
              style={{ flex: 1.5 }}
            >
              {submitting
                ? 'Processing...'
                : event && Number(event.price) > 0
                ? 'Proceed to Payment (₹' + event.price + ')'
                : 'Confirm Free Registration'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={cancelRegistration}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterEvent;
