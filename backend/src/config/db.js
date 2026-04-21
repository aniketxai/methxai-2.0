import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

export async function connectDB() {
	const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/methxai';

	mongoose.set('strictQuery', true);
	await mongoose.connect(mongoUri);
	logger.info('MongoDB connected');
}
