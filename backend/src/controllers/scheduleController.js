import Schedule from '../models/Schedule.js';
import Medicine from '../models/Medicine.js';
import { parseScheduleInstruction, buildDailyScheduleFromMedicines } from '../services/scheduleService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

export const getSchedule = asyncHandler(async (req, res) => {
	const schedules = await Schedule.find().sort({ createdAt: -1 }).limit(100);
	const normalized = buildDailyScheduleFromMedicines(schedules);
	return successResponse(res, 'Schedule fetched', normalized);
});

export const createSchedule = asyncHandler(async (req, res) => {
	const { instruction } = req.body;

	if (!instruction || typeof instruction !== 'string' || !instruction.trim()) {
		const medicines = await Medicine.find().sort({ createdAt: -1 }).limit(30);
		const fallbackSchedules = medicines.map((med) => ({
			medicine: med.name,
			times: ['09:00'],
			dosage: med.dosage,
		}));
		const scheduleBlocks = buildDailyScheduleFromMedicines(fallbackSchedules);
		return successResponse(res, 'Schedule generated from medicines', scheduleBlocks);
	}

	const parsed = parseScheduleInstruction(instruction);
	const schedule = await Schedule.create(parsed);

	return successResponse(res, 'Schedule parsed and saved', schedule, 201);
});
