import axios from 'axios';
import { AppError } from '../utils/AppError.js';

const ESP32_BASE_URL = process.env.ESP32_BASE_URL || 'http://127.0.0.1';
const MOCK_VENDING = String(process.env.MOCK_VENDING || 'true').toLowerCase() === 'true';

export async function dispenseFromSlot(slot) {
	try {
		const response = await axios.post(
			`${ESP32_BASE_URL}/dispense`,
			{ slot },
			{ timeout: 8000 }
		);

		return {
			success: true,
			slot,
			deviceResponse: response.data,
		};
	} catch (error) {
		if (MOCK_VENDING) {
			return {
				success: true,
				slot,
				mock: true,
				deviceResponse: {
					message: `Mock dispense executed for slot ${slot}`,
					timestamp: new Date().toISOString(),
				},
			};
		}

		throw new AppError(`ESP32 dispense failed: ${error.message}`, 502);
	}
}
