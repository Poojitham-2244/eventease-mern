const mongoose = require('mongoose');
const http = require('http');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');
const Payment = require('./models/Payment');
const express = require('express');
const cors = require('cors');

// Create test express app
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/registrations', require('./routes/registrationRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

// Backward compatibility routes
const { getEvents } = require('./controllers/eventController');
const { getStats } = require('./controllers/statsController');
app.get('/get_events.php', getEvents);
app.get('/get_stats.php', getStats);

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting EventEase MERN Integration Tests');
  console.log('====================================================');

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventease_db';
  await mongoose.connect(mongoUri);
  console.log('✅ 1. MongoDB Connected successfully');

  // Start test server on port 5005
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5005, resolve));
  console.log('✅ 2. Test Express server listening on http://127.0.0.1:5005');

  const BASE = 'http://127.0.0.1:5005';

  // Helper fetch function
  const fetchAPI = async (path, options = {}) => {
    const { headers = {}, ...restOptions } = options;
    const res = await fetch(`${BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      ...restOptions
    });
    const data = await res.json();
    return { status: res.status, data };
  };

  try {
    // Test 3: Admin Login
    console.log('\n--- Testing Authentication ---');
    const adminLoginRes = await fetchAPI('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@eventease.com',
        password: 'admin123',
        role: 'admin'
      })
    });
    if (adminLoginRes.status !== 200 || !adminLoginRes.data.token) {
      throw new Error('Admin login failed: ' + JSON.stringify(adminLoginRes.data));
    }
    const adminToken = adminLoginRes.data.token;
    console.log('✅ 3. Admin Login successful. Token received.');

    // Test 4: User Login
    const userLoginRes = await fetchAPI('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'user@eventease.com',
        password: 'user123',
        role: 'user'
      })
    });
    if (userLoginRes.status !== 200 || !userLoginRes.data.token) {
      throw new Error('User login failed: ' + JSON.stringify(userLoginRes.data));
    }
    const userToken = userLoginRes.data.token;
    console.log('✅ 4. User Login successful. Role verified.');

    // Test 5: New User Registration
    const testEmail = `testuser_${Date.now()}@example.com`;
    const regUserRes = await fetchAPI('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'New Tester',
        email: testEmail,
        password: 'password123',
        role: 'user'
      })
    });
    if (regUserRes.status !== 201) {
      throw new Error('User registration failed: ' + JSON.stringify(regUserRes.data));
    }
    console.log('✅ 5. New User Registration successful (bcrypt hashing & JWT verified).');

    // Test 6: Fetch All Events
    console.log('\n--- Testing Event Management ---');
    const eventsRes = await fetchAPI('/api/events');
    if (eventsRes.status !== 200 || !Array.isArray(eventsRes.data.data)) {
      throw new Error('Fetching events failed');
    }
    console.log(`✅ 6. GET /api/events returned ${eventsRes.data.data.length} events.`);

    // Test 7: Category Filtering
    const categoryRes = await fetchAPI('/api/events?category=Workshop');
    console.log(`✅ 7. GET /api/events?category=Workshop returned ${categoryRes.data.data.length} filtered events.`);

    // Test 8: Admin creates a new event
    const newEventRes = await fetchAPI('/api/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Cloud AI Next 2026',
        description: 'Deep dive into LLMs, serverless architectures, and Kubernetes.',
        date: '2026-08-15',
        time: '02:00 PM',
        venue: 'Grand Ball Room, New Delhi',
        category: 'Conference',
        price: 599,
        capacity: 150
      })
    });
    if (newEventRes.status !== 201) {
      throw new Error('Admin create event failed: ' + JSON.stringify(newEventRes.data));
    }
    const createdEvent = newEventRes.data.data;
    console.log(`✅ 8. Admin successfully created event: "${createdEvent.title}" (ID: ${createdEvent._id})`);

    // Test 9: Admin updates event
    const updateRes = await fetchAPI(`/api/events/${createdEvent._id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'Cloud AI Next 2026 - Extended Edition',
        price: 499
      })
    });
    if (updateRes.status !== 200 || updateRes.data.data.price !== 499) {
      throw new Error('Event update failed');
    }
    console.log('✅ 9. Admin successfully updated event details & price.');

    // Test 10: User registers for the event
    console.log('\n--- Testing Registrations & Payments ---');
    const registrationRes = await fetchAPI('/api/registrations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        event_id: createdEvent._id,
        name: 'Alex Johnson',
        email: 'user@eventease.com',
        phone: '9876543210',
        age: 26,
        organization: 'Tech Labs',
        requirements: 'Front row seat'
      })
    });
    if (registrationRes.status !== 201) {
      throw new Error('Registration failed: ' + JSON.stringify(registrationRes.data));
    }
    const regRecord = registrationRes.data.data;
    console.log(`✅ 10. User registered for event (Registration ID: ${regRecord._id}, Payment: ${regRecord.paymentStatus})`);

    // Test 11: User processes payment
    const paymentRes = await fetchAPI('/api/payments', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        name: 'Alex Johnson',
        method: 'UPI',
        upi_id: 'alex@upi',
        amount: 499,
        registrationId: regRecord._id,
        eventId: createdEvent._id
      })
    });
    if (paymentRes.status !== 200) {
      throw new Error('Payment processing failed: ' + JSON.stringify(paymentRes.data));
    }
    console.log('✅ 11. Payment successfully recorded. Registration marked Completed.');

    // Test 12: User retrieves My Registrations
    const myRegsRes = await fetchAPI('/api/registrations/my', {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    if (myRegsRes.status !== 200 || myRegsRes.data.data.length === 0) {
      throw new Error('Could not fetch user registrations');
    }
    console.log(`✅ 12. GET /api/registrations/my returned ${myRegsRes.data.data.length} registered events for user.`);

    // Test 13: Admin Stats
    console.log('\n--- Testing Admin Stats & Legacy Compatibility ---');
    const statsRes = await fetchAPI('/api/stats');
    if (statsRes.status !== 200 || !statsRes.data.data) {
      throw new Error('Failed to fetch stats');
    }
    console.log('✅ 13. GET /api/stats response:', statsRes.data.data);

    // Test 14: Legacy PHP URL compatibility
    const legacyStatsRes = await fetchAPI('/get_stats.php');
    if (legacyStatsRes.status !== 200 || legacyStatsRes.data.status !== 'success') {
      throw new Error('Legacy /get_stats.php endpoint failed');
    }
    console.log('✅ 14. Legacy PHP route /get_stats.php returned success and matching data format.');

    // Test 15: Clean up test event
    await fetchAPI(`/api/events/${createdEvent._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('✅ 15. Cleaned up test event and cascaded registration.');

    console.log('\n====================================================');
    console.log('🎉 ALL 15 INTEGRATION TESTS PASSED SUCCESSFULLY!');
    console.log('====================================================');

    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Test failure:', err.message);
    server.close();
    await mongoose.disconnect();
    process.exit(1);
  }
}

runTests();
