const Event = require('../models/Event');
const User = require('../models/User');
const Registration = require('../models/Registration');
const Payment = require('../models/Payment');

// @desc    Get dashboard statistics for Admin
// @route   GET /api/stats
// @access  Public or Admin (matches get_stats.php)
const getStats = async (req, res) => {
  try {
    const eventCount = await Event.countDocuments();
    const userCount = await User.countDocuments({ role: 'user' });
    const registrationCount = await Registration.countDocuments();
    const pendingVerifications = await Registration.countDocuments({ paymentStatus: 'Pending' });

    // Calculate total revenue from successful payments
    const payments = await Payment.find({ status: 'Success' });
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    res.status(200).json({
      status: 'success',
      data: {
        events: eventCount,
        users: userCount,
        registrations: registrationCount,
        pendingVerifications: pendingVerifications,
        totalRevenue: totalRevenue
      }
    });
  } catch (error) {
    console.error('Error calculating stats:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch statistics'
    });
  }
};

module.exports = { getStats };
