import Vitals from '../models/Vitals.js';
import { classifyVitalsRisk } from '../services/vitalsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

function buildAnalysis({ temperature, spo2, heart_rate }) {
	const analysis = [];

	if (Number.isFinite(temperature)) {
		if (temperature >= 39) {
			analysis.push({ severity: 'high', label: 'High Fever', detail: `Temperature ${temperature}°C is critical.` });
		} else if (temperature >= 37.5) {
			analysis.push({ severity: 'moderate', label: 'Fever Risk', detail: `Temperature ${temperature}°C is elevated.` });
		} else {
			analysis.push({ severity: 'low', label: 'Temperature Normal', detail: `Temperature ${temperature}°C is within range.` });
		}
	}

	if (Number.isFinite(spo2)) {
		if (spo2 < 90) {
			analysis.push({ severity: 'high', label: 'Critical SpO₂', detail: `SpO₂ ${spo2}% is critically low.` });
		} else if (spo2 < 95) {
			analysis.push({ severity: 'moderate', label: 'Low SpO₂', detail: `SpO₂ ${spo2}% is below normal.` });
		} else {
			analysis.push({ severity: 'low', label: 'SpO₂ Normal', detail: `SpO₂ ${spo2}% is healthy.` });
		}
	}

	if (Number.isFinite(heart_rate)) {
		if (heart_rate < 45 || heart_rate > 120) {
			analysis.push({ severity: 'high', label: 'Critical Heart Rate', detail: `Heart rate ${heart_rate} bpm is critical.` });
		} else if (heart_rate < 55 || heart_rate > 100) {
			analysis.push({ severity: 'moderate', label: 'Abnormal Heart Rate', detail: `Heart rate ${heart_rate} bpm needs monitoring.` });
		} else {
			analysis.push({ severity: 'low', label: 'Heart Rate Normal', detail: `Heart rate ${heart_rate} bpm is normal.` });
		}
	}

	return analysis;
}

export const getVitalsHistory = asyncHandler(async (req, res) => {
	const history = await Vitals.find().sort({ createdAt: -1 }).limit(100);
	return successResponse(res, 'Vitals history fetched', history);
});

export const createVitals = asyncHandler(async (req, res) => {
	const { temperature, spo2, heart_rate } = req.body;
	if (temperature === undefined && spo2 === undefined && heart_rate === undefined) {
		throw new AppError('At least one of temperature, spo2 or heart_rate is required', 400);
	}

	const vitalsInput = {
		temperature: temperature === null || temperature === '' || temperature === undefined ? NaN : Number(temperature),
		spo2: spo2 === null || spo2 === '' || spo2 === undefined ? NaN : Number(spo2),
		heart_rate: heart_rate === null || heart_rate === '' || heart_rate === undefined ? NaN : Number(heart_rate),
	};

	if (Object.values(vitalsInput).every(Number.isNaN)) {
		throw new AppError('Provided vitals values must be numeric', 400);
	}

	const persistedVitals = {
		temperature: Number.isFinite(vitalsInput.temperature) ? vitalsInput.temperature : 36.8,
		spo2: Number.isFinite(vitalsInput.spo2) ? vitalsInput.spo2 : 98,
		heart_rate: Number.isFinite(vitalsInput.heart_rate) ? vitalsInput.heart_rate : 75,
	};

	const risk = classifyVitalsRisk(persistedVitals);
	const analysis = buildAnalysis(vitalsInput).map((item) => ({
		...item,
		severity: item.severity === 'high' ? 'high' : item.severity === 'moderate' ? 'moderate' : 'low',
	}));
	const vitals = await Vitals.create({ ...persistedVitals, risk });

	return successResponse(res, 'Vitals analyzed', {
		...vitals.toObject(),
		analysis,
	}, 201);
});
