import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

export let isMongoConnected = false;
let mongoServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<boolean> => {
  const mongoURI = process.env.MONGODB_URI;

  if (mongoURI) {
    try {
      const conn = await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 3000,
      });
      isMongoConnected = true;
      console.log(`[MongoDB] Connected to remote host: ${conn.connection.host}`);
      return true;
    } catch {
      console.warn('[MongoDB] Remote connection failed. Falling back to MongoMemoryServer...');
    }
  }

  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    const conn = await mongoose.connect(uri);
    isMongoConnected = true;
    console.log(`[MongoDB] MongoMemoryServer connected successfully at ${uri}`);
    return true;
  } catch (error) {
    console.error('[MongoDB] Failed to start MongoMemoryServer:', error);
    isMongoConnected = false;
    return false;
  }
};

