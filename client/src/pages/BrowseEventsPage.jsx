import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/api';
import EventCard from '../components/EventCard';

const BrowseEventsPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Conference', 'Workshop', 'Concert', 'Seminar', 'Meetup'];

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchTerm.trim() !== '') params.search = searchTerm.trim();

      const res = await eventService.getAllEvents(params);
      if (res?.data) {
        setEvents(res.data);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedCategory, searchTerm]);

  const handleRegister = (event) => {
    localStorage.setItem('selectedEventId', event._id || event.id);
    navigate(`/register/${event._id || event.id}`);
  };

  return (
    <div className="page-fade-in" style={{ padding: '30px 15px' }}>
      <div className="container">
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h1 style={{ color: '#2c3e50', fontSize: '2.4rem', marginBottom: '8px' }}>
              🎪 Explore All Events
            </h1>
            <p style={{ color: '#7f8c8d', fontSize: '1.05rem' }}>
              Browse through top workshops, summits, and festivals happening near you.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="filter-search-container">
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by event title, location, or keywords..."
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

          {/* Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div className="loading" style={{ width: '35px', height: '35px' }}></div>
              <p style={{ marginTop: '12px', color: '#7f8c8d' }}>Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px', color: '#7f8c8d' }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🎭</div>
              <h3>No matching events found</h3>
              <p>Try searching for different terms or selecting another category.</p>
            </div>
          ) : (
            <div className="events-grid">
              {events.map((event) => (
                <EventCard
                  key={event._id || event.id}
                  event={event}
                  onRegister={handleRegister}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrowseEventsPage;
