const mongoose = require('mongoose');

let cachedConnection = null;

// Connect to MongoDB database (caches connection across serverless invocations)
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedConnection) {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventease_db';
    cachedConnection = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000
      })
      .then((conn) => {
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cachedConnection = null;
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        if (!process.env.VERCEL) {
          process.exit(1);
        }
        throw error;
      });
  }

  return cachedConnection;
};

module.exports = connectDB;
