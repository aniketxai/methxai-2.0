import Interaction from '../models/Interaction.js';
import { evaluateInteraction } from '../services/interactionService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

export const getInteractions = asyncHandler(async (req, res) => {
	const interactions = await Interaction.find().sort({ createdAt: -1 }).limit(100);
	return successResponse(res, 'Interactions fetched', interactions);
});

export const createInteraction = asyncHandler(async (req, res) => {
	const { drug1, drug2 } = req.body;
	if (!drug1 || !drug2) {
		throw new AppError('drug1 and drug2 are required', 400);
	}

	const result = evaluateInteraction(drug1, drug2);
	const interaction = await Interaction.create({ drug1, drug2, ...result });

	return successResponse(res, 'Interaction analyzed', interaction, 201);
});
