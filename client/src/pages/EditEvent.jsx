import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';

const EditEvent = () => {
  const { id } = useParams();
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

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await eventService.getEventById(id);
        if (res?.data) {
          const e = res.data;
          setFormData({
            title: e.title || '',
            description: e.description || '',
            date: e.date || e.event_date || '',
            time: e.time || '10:00',
            venue: e.venue || e.location || '',
            price: e.price !== undefined ? e.price : 0,
            category: e.category || 'Conference',
            capacity: e.capacity || 100,
            latitude: e.latitude !== null && e.latitude !== undefined ? e.latitude : '',
            longitude: e.longitude !== null && e.longitude !== undefined ? e.longitude : ''
          });
        }
      } catch (err) {
        console.error('Error fetching event to edit:', err);
        setErrorMsg('Failed to fetch event data.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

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

      const res = await eventService.updateEvent(id, payload);

      if (res.success || res.status === 'success') {
        setSuccessMsg('✅ Event updated successfully!');
        setTimeout(() => {
          navigate('/admin');
        }, 800);
      } else {
        setErrorMsg('Failed to update event: ' + (res.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error updating event:', err);
      setErrorMsg(err.message || 'Network error while updating event.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'white' }}>
        <div className="loading" style={{ width: '40px', height: '40px' }}></div>
        <p style={{ marginTop: '15px' }}>Loading event details...</p>
      </div>
    );
  }

  return (
    <div className="page-fade-in" style={{ padding: '20px 0' }}>
      <div className="event-form-container">
        <h2>✏️ Edit Event</h2>

        {errorMsg && <div className="message-box message-error">{errorMsg}</div>}
        {successMsg && <div className="message-box message-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title *</label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Event Description *</label>
            <textarea
              name="description"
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
                value={formData.capacity}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Coordinates (Lat, Lng)</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  placeholder="Lat"
                  value={formData.latitude}
                  onChange={handleChange}
                />
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  placeholder="Lng"
                  value={formData.longitude}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="btn-row">
            <button type="submit" className="btn-create" disabled={submitting}>
              {submitting ? 'Updating Event...' : 'Save Changes'}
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

export default EditEvent;
