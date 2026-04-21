import { dispenseFromSlot } from '../services/vendingService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

export const dispenseMedicine = asyncHandler(async (req, res) => {
	const { slot } = req.body;
	if (!slot && slot !== 0) {
		throw new AppError('slot is required', 400);
	}

	const result = await dispenseFromSlot(slot);
	return successResponse(res, 'Dispense command sent', result);
});
