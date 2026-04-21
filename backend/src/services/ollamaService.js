import axios from 'axios';
import { AppError } from '../utils/AppError.js';

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434/api/generate';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';

function safeJsonParse(text) {
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}

export async function analyzeOCRText(ocrText) {
	const prompt = `You are a strict JSON extractor for medical OCR text.\nExtract medicine details and a safety warning from this OCR input.\nReturn ONLY valid JSON with keys: medicine, dosage, warning.\nOCR Text:\n${ocrText}`;

	const response = await axios.post(
		OLLAMA_URL,
		{
			model: OLLAMA_MODEL,
			prompt,
			stream: false,
			format: 'json',
		},
		{ timeout: 15000 }
	);

	const raw = response?.data?.response;
	if (!raw) {
		throw new AppError('Invalid response from Ollama API', 502);
	}

	const parsed = typeof raw === 'string' ? safeJsonParse(raw) : raw;
	if (!parsed || typeof parsed !== 'object') {
		throw new AppError('Unable to parse Ollama output', 502);
	}

	return {
		medicine: String(parsed.medicine || '').trim() || 'Unknown',
		dosage: String(parsed.dosage || '').trim() || 'Not specified',
		warning: String(parsed.warning || '').trim() || 'No warning generated',
	};
}

