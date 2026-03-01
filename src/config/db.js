import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    // Disable buffering globally to ensure queries fail immediately if not connected
    mongoose.set('bufferCommands', false);

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Fail after 5 seconds if server not found
      bufferCommands: false, // Disable buffering for this connection
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Warning: Could not connect to MongoDB: ${error.message}`);
    console.warn(`Running in disconnected mode. Persistent features will be unavailable.`);
    // Do not process.exit(1) to allow the server to start even without a database
  }
};

export default connectDB;
