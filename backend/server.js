import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { logger } from './src/utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const PORT = process.env.PORT || 5000;

async function bootstrap() {
	try {
		await connectDB();

		app.listen(PORT, () => {
			logger.info(`Backend running on http://localhost:${PORT}`);
		});
	} catch (error) {
		logger.error('Failed to start server', {
			error: error.message,
			stack: error.stack,
		});
		process.exit(1);
	}
}

bootstrap();
