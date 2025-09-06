import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb+srv://Vardhan1910:VARgh%40245@vardhancluster.pny8g.mongodb.net/Stock?retryWrites=true&w=majority';

export async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

export async function disconnectDatabase() {
  try {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ MongoDB disconnection error:', error);
  }
}
