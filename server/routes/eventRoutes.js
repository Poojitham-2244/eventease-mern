const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} = require('../controllers/eventController');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// Public routes for browsing events
router.get('/', getEvents);
router.get('/:id', getEventById);

// Admin routes for event management
router.post('/', protect, adminOnly, createEvent);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);

module.exports = router;
