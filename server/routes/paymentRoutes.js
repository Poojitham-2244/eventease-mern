const express = require('express');
const router = express.Router();
const {
  processPayment,
  getAllPayments,
  getMyPayments
} = require('../controllers/paymentController');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// Record payment (Public or Authenticated)
router.post('/', optionalAuth, processPayment);

// Admin view all payments
router.get('/', protect, adminOnly, getAllPayments);

// User view own payments
router.get('/my', protect, getMyPayments);

module.exports = router;
