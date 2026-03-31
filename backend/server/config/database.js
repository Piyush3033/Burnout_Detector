import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/burnout_db';
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      minPoolSize: 2,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 5000,
    });

    console.log('[DB] MongoDB connected successfully');
    
    // Setup TTL indexes for activity logs (90 days)
    const db = mongoose.connection.db;
    await db.collection('activity_logs').createIndex(
      { timestamp: 1 },
      { expireAfterSeconds: 7776000 } // 90 days
    );
    
    console.log('[DB] TTL indexes configured');
    
    return mongoose.connection;
  } catch (error) {
    console.error('[DB ERROR]', error.message);
    process.exit(1);
  }
};

export default connectDB;
