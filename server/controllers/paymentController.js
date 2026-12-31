const Payment = require('../models/Payment');
const Registration = require('../models/Registration');

// @desc    Process & Record Payment
// @route   POST /api/payments
// @access  Public / Authenticated
const processPayment = async (req, res) => {
  try {
    const {
      name,
      method,
      upi_id,
      amount,
      registrationId,
      eventId
    } = req.body;

    // Validate input
    if (!upi_id || !amount || Number(amount) <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing or invalid UPI ID or amount.'
      });
    }

    const userName = name || (req.user ? req.user.name : 'Dynamic User');

    // Create payment record in MongoDB
    const payment = await Payment.create({
      registration: registrationId || null,
      event: eventId || null,
      user: req.user ? req.user._id : null,
      name: userName,
      method: method || 'UPI',
      upi_id: upi_id.trim(),
      amount: Number(amount),
      status: 'Success'
    });

    // If registrationId is provided, update registration status to Completed
    if (registrationId) {
      await Registration.findByIdAndUpdate(registrationId, {
        paymentStatus: 'Completed',
        amountPaid: Number(amount)
      });
    }

    res.status(200).json({
      status: 'success',
      message: `✅ Payment Successful! ₹${amount} recorded under ${upi_id}.`,
      redirect: 'user_dashboard.html',
      data: payment
    });
  } catch (error) {
    console.error('Payment Error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || '❌ Payment failed. Try again.'
    });
  }
};

// @desc    Get all payments (Admin only)
// @route   GET /api/payments
// @access  Private / Admin
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('registration')
      .populate('event', 'title price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: payments
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch payments'
    });
  }
};

// @desc    Get current user's payments
// @route   GET /api/payments/my
// @access  Private
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('event', 'title venue date price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error fetching payments'
    });
  }
};

module.exports = {
  processPayment,
  getAllPayments,
  getMyPayments
};
