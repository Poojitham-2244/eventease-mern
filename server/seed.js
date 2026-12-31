const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');
const Payment = require('./models/Payment');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventease_db';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Event.deleteMany();
    await Registration.deleteMany();
    await Payment.deleteMany();
    console.log('🧹 Cleared existing database collections.');

    // 1. Create Default Users (Admin & Standard User)
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const userPassword = await bcrypt.hash('user123', salt);

    const admin = await User.create({
      name: 'EventEase Admin',
      email: 'admin@eventease.com',
      password: adminPassword,
      role: 'admin',
      phone: '9876543210'
    });

    const regularUser = await User.create({
      name: 'Alex Johnson',
      email: 'user@eventease.com',
      password: userPassword,
      role: 'user',
      phone: '9123456789'
    });

    console.log('👤 Created Users:');
    console.log('   Admin: admin@eventease.com / admin123');
    console.log('   User:  user@eventease.com / user123');

    // 2. Create Initial Events
    const events = await Event.insertMany([
      {
        title: 'Global Tech Innovators Summit 2026',
        description: 'Join industry pioneers and tech leaders to explore the future of AI, Cloud Native architectures, and Quantum Computing.',
        date: '2026-04-15',
        time: '09:30 AM',
        venue: 'Convention Center, Bangalore',
        category: 'Conference',
        price: 999,
        capacity: 250,
        latitude: 12.9716,
        longitude: 77.5946,
        organizer: 'TechWorld Global',
        createdBy: admin._id
      },
      {
        title: 'Full Stack MERN Architecture Workshop',
        description: 'Hands-on intensive masterclass on designing scalable RESTful APIs, modern React frontends, and database optimizations.',
        date: '2026-05-10',
        time: '11:00 AM',
        venue: 'Cyber Hub Auditorium, Hyderabad',
        category: 'Workshop',
        price: 499,
        capacity: 120,
        latitude: 17.3850,
        longitude: 78.4867,
        organizer: 'DevSkills Academy',
        createdBy: admin._id
      },
      {
        title: 'Symphony Under the Stars Concert',
        description: 'An enchanting evening of live classical fusion, acoustic melodies, and world-class orchestral performances.',
        date: '2026-06-20',
        time: '06:30 PM',
        venue: 'Open Air Theatre, Mumbai',
        category: 'Concert',
        price: 750,
        capacity: 400,
        latitude: 19.0760,
        longitude: 72.8777,
        organizer: 'Melody Wave Productions',
        createdBy: admin._id
      },
      {
        title: 'AI in Healthcare & Biotechnology Seminar',
        description: 'Deep dive into computer vision in diagnostics, genomic sequencing advancements, and automated patient care systems.',
        date: '2026-07-05',
        time: '10:00 AM',
        venue: 'Science City Auditorium, Chennai',
        category: 'Seminar',
        price: 0,
        capacity: 180,
        latitude: 13.0827,
        longitude: 80.2707,
        organizer: 'BioTech Forum',
        createdBy: admin._id
      }
    ]);

    console.log(`🎪 Created ${events.length} sample events.`);

    // 3. Create Sample Registration for the Regular User
    const sampleRegistration = await Registration.create({
      event: events[0]._id,
      user: regularUser._id,
      name: regularUser.name,
      email: regularUser.email,
      phone: regularUser.phone,
      age: 24,
      organization: 'Tech Innovations Inc.',
      requirements: 'Vegetarian lunch and aisle seating preference',
      paymentStatus: 'Completed',
      amountPaid: 999
    });

    // 4. Create Sample Payment
    await Payment.create({
      registration: sampleRegistration._id,
      event: events[0]._id,
      user: regularUser._id,
      name: regularUser.name,
      method: 'UPI',
      upi_id: 'alex@okaxis',
      amount: 999,
      status: 'Success'
    });

    console.log('💳 Created sample registration & payment.');
    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
