const mongoose = require('mongoose');

// Registration Schema for Event Signups
const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    name: {
      type: String,
      required: [true, 'Participant name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Participant email is required'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required']
    },
    age: {
      type: Number,
      default: null
    },
    organization: {
      type: String,
      default: ''
    },
    requirements: {
      type: String,
      default: ''
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Free'],
      default: 'Pending'
    },
    amountPaid: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Registration', registrationSchema);
