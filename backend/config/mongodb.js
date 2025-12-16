const { MongoClient } = require('mongodb');
require('dotenv').config();

let mongoDb = null;

const connectMongoDB = async () => {
  try {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    mongoDb = client.db('boarding_house_logs');
    console.log('✓ MongoDB connected successfully');
    return mongoDb;
  } catch (error) {
    console.error('✗ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

const getMongoDb = () => mongoDb;

module.exports = { connectMongoDB, getMongoDb };
