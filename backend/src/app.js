import express from 'express';
import cors from 'cors';

import healthRoutes from './routes/health.js';
import medicineRoutes from './routes/medicineRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import interactionRoutes from './routes/interactionRoutes.js';
import scheduleRoutes from './routes/scheduleRoutes.js';
import vitalsRoutes from './routes/vitalsRoutes.js';
import vendingRoutes from './routes/vendingRoutes.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(requestLogger);

app.get('/', (req, res) => {
	void req;
	res.json({
		success: true,
		message: 'MethXAI Backend API is running',
		data: {
			service: 'methxai-backend',
			timestamp: new Date().toISOString(),
		},
	});
});

app.use('/api/health', healthRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/vitals', vitalsRoutes);
app.use('/api/vending', vendingRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
