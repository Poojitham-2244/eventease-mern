const Registration = require('../models/Registration');
const Event = require('../models/Event');

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Public / Authenticated
const registerForEvent = async (req, res) => {
  try {
    const {
      event_id,
      eventId,
      name,
      email,
      phone,
      age,
      organization,
      requirements
    } = req.body;

    const targetEventId = event_id || eventId;

    if (!targetEventId || !name || !email || !phone) {
      return res.status(400).json({
        status: 'error',
        message: 'Please fill in all required fields (event, name, email, phone)'
      });
    }

    // Check if event exists
    const event = await Event.findById(targetEventId);
    if (!event) {
      return res.status(404).json({
        status: 'error',
        message: 'Selected event not found'
      });
    }

    // Determine initial payment status
    const paymentStatus = event.price > 0 ? 'Pending' : 'Free';

    // Create registration
    const registration = await Registration.create({
      event: targetEventId,
      user: req.user ? req.user._id : null,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      age: age ? Number(age) : null,
      organization: organization ? organization.trim() : '',
      requirements: requirements ? requirements.trim() : '',
      paymentStatus,
      amountPaid: event.price > 0 ? 0 : 0
    });

    const populatedRegistration = await Registration.findById(registration._id).populate('event');

    res.status(201).json({
      status: 'success',
      message: 'Registration successful! Proceeding to payment...',
      data: populatedRegistration
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to complete registration'
    });
  }
};

// @desc    Get registrations of current logged-in user
// @route   GET /api/registrations/my
// @access  Private
const getMyRegistrations = async (req, res) => {
  try {
    // Find registrations by user ID or user email
    const registrations = await Registration.find({
      $or: [
        { user: req.user._id },
        { email: req.user.email.toLowerCase() }
      ]
    })
      .populate('event')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: registrations
    });
  } catch (error) {
    console.error('Error fetching my registrations:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Could not fetch your registrations'
    });
  }
};

// @desc    Get all registrations (Admin only)
// @route   GET /api/registrations/all
// @access  Private / Admin
const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('event', 'title date venue price category')
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: registrations
    });
  } catch (error) {
    console.error('Error fetching all registrations:', error);
    res.status(500).json({
      status: 'error',
      message: error.message || 'Could not fetch registrations'
    });
  }
};

// @desc    Get registrations for a specific event
// @route   GET /api/registrations/event/:eventId
// @access  Private / Admin
const getEventRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      data: registrations
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to fetch event participants'
    });
  }
};

// @desc    Delete / Cancel a registration
// @route   DELETE /api/registrations/:id
// @access  Private
const deleteRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({
        status: 'error',
        message: 'Registration not found'
      });
    }

    // Verify ownership or admin role
    const isOwner = req.user && registration.user && registration.user.toString() === req.user._id.toString();
    const isEmailOwner = req.user && registration.email === req.user.email;
    const isAdmin = req.user && req.user.role === 'admin';

    if (!isOwner && !isEmailOwner && !isAdmin) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not authorized to cancel this registration'
      });
    }

    await Registration.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Registration cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message || 'Error cancelling registration'
    });
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getAllRegistrations,
  getEventRegistrations,
  deleteRegistration
};
