import mongoose from 'mongoose';
import { addMedicine, listMedicines, deleteMedicineById } from '../services/medicineService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

export const createMedicine = asyncHandler(async (req, res) => {
	const { name, dosage, expiry, quantity, status } = req.body;

	if (!name || !dosage || !expiry || quantity === undefined) {
		throw new AppError('name, dosage, expiry and quantity are required', 400);
	}

	const medicine = await addMedicine({ name, dosage, expiry, quantity, status });
	return successResponse(res, 'Medicine added', medicine, 201);
});

export const getMedicines = asyncHandler(async (req, res) => {
	const medicines = await listMedicines();
	return successResponse(res, 'Medicines fetched', medicines);
});

export const removeMedicine = asyncHandler(async (req, res) => {
	const { id } = req.params;
	if (!mongoose.Types.ObjectId.isValid(id)) {
		throw new AppError('Invalid medicine id', 400);
	}

	const deleted = await deleteMedicineById(id);
	if (!deleted) {
		throw new AppError('Medicine not found', 404);
	}

	return successResponse(res, 'Medicine deleted', { id });
});
