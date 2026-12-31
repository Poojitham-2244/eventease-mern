const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB().catch((err) => console.error('Initial DB connection failed:', err.message));

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure DB connection is ready before handling API routes (for serverless cold starts)
const ensureDB = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed. Please try again.'
    });
  }
};

// Welcome / Health check route
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: '✨ EventEase API is running smoothly',
    endpoints: {
      auth: '/api/auth',
      events: '/api/events',
      registrations: '/api/registrations',
      payments: '/api/payments',
      stats: '/api/stats'
    }
  });
});

// API Routes
app.use('/api/auth', ensureDB, require('./routes/authRoutes'));
app.use('/api/events', ensureDB, require('./routes/eventRoutes'));
app.use('/api/registrations', ensureDB, require('./routes/registrationRoutes'));
app.use('/api/payments', ensureDB, require('./routes/paymentRoutes'));
app.use('/api/stats', ensureDB, require('./routes/statsRoutes'));

// Backward Compatibility Aliases for original PHP endpoints
const { getEvents } = require('./controllers/eventController');
const { getStats } = require('./controllers/statsController');
app.get('/get_events.php', ensureDB, getEvents);
app.get('/get_event1.php', ensureDB, getEvents);
app.get('/fetch_events.php', ensureDB, getEvents);
app.get('/get_stats.php', ensureDB, getStats);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `API Route not found: ${req.originalUrl}`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    status: 'error',
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 EventEase Server running on port ${PORT}`);
    console.log(`🌐 Base URL: http://localhost:${PORT}`);
  });
}

module.exports = app;
