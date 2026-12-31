const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getMyRegistrations,
  getAllRegistrations,
  getEventRegistrations,
  deleteRegistration
} = require('../controllers/registrationController');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// Register for an event (works for logged in users as well as guests)
router.post('/', optionalAuth, registerForEvent);

// User's own registered events
router.get('/my', protect, getMyRegistrations);

// Admin view of all registrations
router.get('/all', protect, adminOnly, getAllRegistrations);

// Admin view for a specific event
router.get('/event/:eventId', protect, adminOnly, getEventRegistrations);

// Cancel registration
router.delete('/:id', protect, deleteRegistration);

module.exports = router;
