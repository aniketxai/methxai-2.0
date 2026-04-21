import { analyzeOCRText } from '../services/ollamaService.js';
import { scanMedicineLabel, scanMedicineLabelFromBase64, scanMedicineLabelFromBuffer } from '../services/ocrService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { successResponse } from '../utils/apiResponse.js';

export const analyzeOCR = asyncHandler(async (req, res) => {
	const { text } = req.body;
	if (!text || typeof text !== 'string') {
		throw new AppError('OCR text is required', 400);
	}

	const result = await analyzeOCRText(text);
	return successResponse(res, 'OCR analyzed successfully', result);
});

export const scanOCRFromStream = asyncHandler(async (req, res) => {
	const body = req.body || {};
	const { streamUrl, imageBase64, image } = body;
	const fileBuffer = req.file?.buffer;
	const fileMimeType = req.file?.mimetype;

	if (fileBuffer) {
		const result = await scanMedicineLabelFromBuffer(fileBuffer, fileMimeType);
		return successResponse(res, 'Medicine label scanned successfully', result);
	}

	if (typeof imageBase64 === 'string' && imageBase64.trim()) {
		const result = await scanMedicineLabelFromBase64(imageBase64);
		return successResponse(res, 'Medicine label scanned successfully', result);
	}

	if (typeof image === 'string' && image.trim()) {
		const result = await scanMedicineLabelFromBase64(image);
		return successResponse(res, 'Medicine label scanned successfully', result);
	}

	if (typeof streamUrl === 'string' && streamUrl.trim()) {
		const result = await scanMedicineLabel(streamUrl);
		return successResponse(res, 'Medicine label scanned successfully', result);
	}

	throw new AppError('streamUrl, imageBase64, or image file is required', 400);
});

export const scanOCRFromUpload = asyncHandler(async (req, res) => {
	if (!req.file?.buffer) {
		throw new AppError('image file is required', 400);
	}

	const result = await scanMedicineLabelFromBuffer(req.file.buffer, req.file.mimetype);
	return successResponse(res, 'Medicine label scanned successfully', result);
});
