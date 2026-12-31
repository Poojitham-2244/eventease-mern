const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Get all events (with optional search and category filter)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = {};

    // Filter by category if provided and not "All"
    if (category && category !== 'All' && category !== 'Select Category') {
      query.category = category;
    }

    // Search by title or venue/location or description
    if (search && search.trim() !== '') {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { venue: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    const events = await Event.find(query).sort({ date: 1, createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: events
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch events'
    });
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: event
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching event details'
    });
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private / Admin
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      time,
      venue,
      location,
      price,
      amount,
      category,
      capacity,
      latitude,
      longitude
    } = req.body;

    const finalVenue = venue || location || 'Main Auditorium';
    const finalPrice = price !== undefined ? Number(price) : (amount !== undefined ? Number(amount) : 0);

    if (!title || !description || !date) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Please provide event title, description, and date'
      });
    }

    const newEvent = await Event.create({
      title: title.trim(),
      description: description.trim(),
      date,
      time: time || '10:00 AM',
      venue: finalVenue.trim(),
      category: category && category !== 'Select Category' ? category : 'Conference',
      price: finalPrice,
      capacity: capacity ? Number(capacity) : 100,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      createdBy: req.user ? req.user._id : null
    });

    res.status(201).json({
      success: true,
      status: 'success',
      message: 'Event added successfully!',
      data: newEvent
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Failed to create event'
    });
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private / Admin
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    const {
      title,
      description,
      date,
      time,
      venue,
      location,
      price,
      amount,
      category,
      capacity,
      latitude,
      longitude
    } = req.body;

    event.title = title !== undefined ? title : event.title;
    event.description = description !== undefined ? description : event.description;
    event.date = date !== undefined ? date : event.date;
    event.time = time !== undefined ? time : event.time;
    event.venue = (venue || location) !== undefined ? (venue || location) : event.venue;
    event.price = (price !== undefined ? Number(price) : (amount !== undefined ? Number(amount) : event.price));
    if (category && category !== 'Select Category') event.category = category;
    if (capacity !== undefined) event.capacity = Number(capacity);
    if (latitude !== undefined) event.latitude = Number(latitude);
    if (longitude !== undefined) event.longitude = Number(longitude);

    const updatedEvent = await event.save();

    res.status(200).json({
      success: true,
      status: 'success',
      message: 'Event updated successfully!',
      data: updatedEvent
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update event'
    });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private / Admin
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    // Delete event
    await Event.findByIdAndDelete(req.params.id);

    // Also remove registrations related to this event
    await Registration.deleteMany({ event: req.params.id });

    res.status(200).json({
      status: 'success',
      message: 'Event and associated registrations deleted successfully!'
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to delete event'
    });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
