const mongoose = require('mongoose');

// Event Schema for Event Management
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Event description is required']
    },
    date: {
      type: String,
      required: [true, 'Event date is required']
    },
    time: {
      type: String,
      default: '10:00'
    },
    venue: {
      type: String,
      required: [true, 'Venue / Location is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Conference', 'Workshop', 'Concert', 'Seminar', 'Meetup', 'Other'],
      default: 'Conference'
    },
    price: {
      type: Number,
      default: 0
    },
    capacity: {
      type: Number,
      default: 100
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    },
    organizer: {
      type: String,
      default: 'EventEase Team'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

// Virtual property so frontend can access `event_date` or `location` seamlessly
eventSchema.virtual('event_date').get(function () {
  return this.date;
});
eventSchema.virtual('location').get(function () {
  return this.venue;
});

// Configure JSON serialization to include virtuals
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
