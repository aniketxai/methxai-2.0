import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

export async function connectDB() {
	const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/methxai';

	mongoose.set('strictQuery', true);
	try {
		await mongoose.connect(mongoUri);
		logger.info('MongoDB connected');
	} catch (error) {
		if (mongoUri !== 'mongodb://127.0.0.1:27017/methxai') {
			logger.error(`Failed to connect to MONGO_URI (${error.message}). Attempting fallback to local MongoDB...`);
			try {
				await mongoose.connect('mongodb://127.0.0.1:27017/methxai');
				logger.info('Connected to local fallback MongoDB (mongodb://127.0.0.1:27017/methxai)');
				return;
			} catch (fallbackError) {
				throw error;
			}
		}
		throw error;
	}
}

