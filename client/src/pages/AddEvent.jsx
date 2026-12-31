import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';

const AddEvent = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '10:00',
    venue: '',
    price: 0,
    category: 'Conference',
    capacity: 100,
    latitude: '',
    longitude: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        price: Number(formData.price) || 0,
        capacity: Number(formData.capacity) || 100,
        latitude: formData.latitude ? Number(formData.latitude) : null,
        longitude: formData.longitude ? Number(formData.longitude) : null
      };

      const res = await eventService.createEvent(payload);

      if (res.success || res.status === 'success') {
        setSuccessMsg('✅ Event added successfully!');
        setTimeout(() => {
          navigate('/admin');
        }, 800);
      } else {
        setErrorMsg('Failed to add event: ' + (res.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error adding event:', err);
      setErrorMsg(err.message || 'Network error while adding event.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-fade-in" style={{ padding: '20px 0' }}>
      <div className="event-form-container">
        <h2>➕ Add New Event</h2>

        {errorMsg && <div className="message-box message-error">{errorMsg}</div>}
        {successMsg && <div className="message-box message-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title *</label>
            <input
              type="text"
              name="title"
              placeholder="Enter event title"
              required
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Event Description *</label>
            <textarea
              name="description"
              placeholder="Describe your event, speakers, key takeaways..."
              rows={3}
              required
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Event Date *</label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Event Time</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Venue / Location *</label>
            <input
              type="text"
              name="venue"
              placeholder="Enter venue or hall address"
              required
              value={formData.venue}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Ticket Price (₹)</label>
              <input
                type="number"
                name="price"
                min="0"
                step="any"
                placeholder="0 for Free event"
                value={formData.price}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Event Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                <option value="Conference">Conference</option>
                <option value="Workshop">Workshop</option>
                <option value="Concert">Concert</option>
                <option value="Seminar">Seminar</option>
                <option value="Meetup">Meetup</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Capacity (Seats)</label>
              <input
                type="number"
                name="capacity"
                min="1"
                placeholder="100"
                value={formData.capacity}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Venue Coordinates (Optional)</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  placeholder="Lat (e.g. 12.97)"
                  value={formData.latitude}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  placeholder="Lng (e.g. 77.59)"
                  value={formData.longitude}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="btn-row">
            <button type="submit" className="btn-create" disabled={submitting}>
              {submitting ? 'Creating Event...' : 'Create Event'}
            </button>
            <button
              type="button"
              className="btn-cancel"
              style={{ flex: 1, marginTop: 0 }}
              onClick={() => navigate('/admin')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEvent;
