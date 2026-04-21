import axios from 'axios';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { AppError } from '../utils/AppError.js';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OCR_SCRIPT_PATH = path.join(__dirname, '../../ocr.py');
const PROJECT_PYTHON_PATH = path.join(__dirname, '../../../.venv/bin/python');

const OCR_PYTHON_CMD = process.env.OCR_PYTHON_CMD || PROJECT_PYTHON_PATH;
const IMAGE_FETCH_TIMEOUT_MS = Number(process.env.IMAGE_FETCH_TIMEOUT_MS || 8000);
const OCR_TIMEOUT_MS = Number(process.env.OCR_TIMEOUT_MS || 20000);
const EXPIRY_WARNING_DAYS = Number(process.env.EXPIRY_WARNING_DAYS || 30);

function normalizeText(value) {
	return String(value || '').trim();
}

function safeField(value, fallback) {
	const cleaned = normalizeText(value);
	return cleaned || fallback;
}

function normalizeDigits(value) {
	return String(value || '').replace(/\D/g, '');
}

function isValidDateParts(year, month, day) {
	const y = Number(year);
	const m = Number(month);
	const d = Number(day);
	if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
	if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;

	const probe = new Date(Date.UTC(y, m - 1, d));
	return (
		probe.getUTCFullYear() === y &&
		probe.getUTCMonth() === m - 1 &&
		probe.getUTCDate() === d
	);
}

function pad2(value) {
	return String(value).padStart(2, '0');
}

function toIsoDate(year, month, day) {
	if (!isValidDateParts(year, month, day)) return '';
	return `${year}-${pad2(month)}-${pad2(day)}`;
}

function parseIsoDateParts(value) {
	const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
	if (!match) return null;

	const [, y, m, d] = match;
	if (!isValidDateParts(y, m, d)) return null;

	return {
		year: Number(y),
		month: Number(m),
		day: Number(d),
	};
}

function endOfMonthIso(year, month) {
	const y = Number(year);
	const m = Number(month);
	if (!Number.isInteger(y) || !Number.isInteger(m) || y < 1900 || y > 2100 || m < 1 || m > 12) {
		return '';
	}

	const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
	return `${y}-${pad2(m)}-${pad2(lastDay)}`;
}

function normalizeExpiryCandidate(candidate) {
	const value = normalizeText(candidate)
		.replace(/[|]/g, ' ')
		.replace(/[—–−]/g, '-')
		.replace(/[,:;]/g, ' ')
		.replace(/\s+/g, ' ');
	if (!value) return '';

	const fixed = value
		.replace(/(\d)[oO](\d)/g, '$10$2')
		.replace(/(\d)[sS](\d)/g, '$15$2')
		.replace(/(\d)[iIl|](\d)/g, '$11$2');

	const ymd = fixed.match(/\b(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/);
	if (ymd) {
		return toIsoDate(ymd[1], ymd[2], ymd[3]);
	}

	const dmy = fixed.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/);
	if (dmy) {
		let [, d, m, y] = dmy;
		if (y.length === 2) y = `20${y}`;
		return toIsoDate(y, m, d);
	}

	const mmyyyy = fixed.match(/\b(\d{1,2})[\/\-.](\d{2}|\d{4})\b/);
	if (mmyyyy) {
		let [, m, y] = mmyyyy;
		if (y.length === 2) y = `20${y}`;
		return endOfMonthIso(y, m);
	}

	const digits = normalizeDigits(fixed);
	if (digits.length === 8) {
		const asYMD = toIsoDate(digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8));
		if (asYMD) return asYMD;

		const asDMY = toIsoDate(digits.slice(4, 8), digits.slice(2, 4), digits.slice(0, 2));
		if (asDMY) return asDMY;
	}

	if (digits.length === 6) {
		const asYYYYMM = endOfMonthIso(digits.slice(0, 4), digits.slice(4, 6));
		if (asYYYYMM) return asYYYYMM;

		const asMMYYYY = endOfMonthIso(digits.slice(2, 6), digits.slice(0, 2));
		if (asMMYYYY) return asMMYYYY;

		const asMMYY = endOfMonthIso(`20${digits.slice(2, 4)}`, digits.slice(0, 2));
		if (asMMYY) return asMMYY;
	}

	if (digits.length === 4) {
		return endOfMonthIso(`20${digits.slice(2, 4)}`, digits.slice(0, 2));
	}

	return '';
}

function isMetadataLine(line) {
	return /\b(batch|lot|exp|expiry|dosage|mg|ml|manufacturer|mfg|use before|best before)\b/i.test(line);
}

function toIsoLikeDate(raw) {
	return normalizeExpiryCandidate(raw);
}

function inferStatusFromExpiry(expiryDate, confidence = 0) {
	const parts = parseIsoDateParts(expiryDate);
	if (!parts) {
		return 'warning';
	}

	const expiryEnd = new Date(parts.year, parts.month - 1, parts.day, 23, 59, 59, 999);
	const now = new Date();
	const diffDays = (expiryEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

	if (diffDays < 0) return 'danger';
	if (diffDays <= EXPIRY_WARNING_DAYS) return 'warning';
	return 'safe';
}

function buildImageUrlCandidates(streamUrl) {
	const raw = normalizeText(streamUrl);
	if (!raw) {
		throw new AppError('streamUrl is required', 400);
	}

	let parsed;
	try {
		parsed = new URL(raw);
	} catch {
		throw new AppError('Invalid streamUrl format', 400);
	}

	if (!['http:', 'https:'].includes(parsed.protocol)) {
		throw new AppError('streamUrl must be an HTTP or HTTPS URL', 400);
	}

	const candidates = [parsed.toString()];

	if (/\/stream\/?$/i.test(parsed.pathname)) {
		const captureUrl = new URL(parsed.toString());
		captureUrl.pathname = captureUrl.pathname.replace(/\/stream\/?$/i, '/capture');
		candidates.unshift(captureUrl.toString());
	}

	return [...new Set(candidates)];
}

async function downloadImageToTempFile(imageUrl) {
	const response = await axios.get(imageUrl, {
		responseType: 'arraybuffer',
		timeout: IMAGE_FETCH_TIMEOUT_MS,
		validateStatus: (status) => status >= 200 && status < 300,
	});

	const contentType = String(response.headers?.['content-type'] || '').toLowerCase();
	const ext = contentType.includes('png') ? '.png' : '.jpg';
	const tempPath = path.join(os.tmpdir(), `methxai-ocr-${randomUUID()}${ext}`);

	await fs.writeFile(tempPath, Buffer.from(response.data));
	return tempPath;
}

function parseBase64Image(imageBase64) {
	const raw = normalizeText(imageBase64);
	if (!raw) {
		throw new AppError('imageBase64 is required', 400);
	}

	const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
	const base64Data = match ? match[2] : raw;
	const mimeType = match ? match[1].toLowerCase() : 'image/jpeg';
	const ext = mimeType.includes('png') ? '.png' : mimeType.includes('webp') ? '.webp' : '.jpg';

	return {
		buffer: Buffer.from(base64Data, 'base64'),
		ext,
	};
}

async function writeBase64ImageToTempFile(imageBase64) {
	const { buffer, ext } = parseBase64Image(imageBase64);
	return writeBufferToTempFile(buffer, ext);
}

async function writeBufferToTempFile(buffer, ext = '.jpg') {
	const tempPath = path.join(os.tmpdir(), `methxai-ocr-${randomUUID()}${ext}`);
	await fs.writeFile(tempPath, buffer);
	return tempPath;
}

async function runPythonOCR(imagePath) {
	try {
		const { stdout } = await execFileAsync(OCR_PYTHON_CMD, [OCR_SCRIPT_PATH, imagePath], {
			timeout: OCR_TIMEOUT_MS,
			maxBuffer: 1024 * 1024,
		});

		const parsed = JSON.parse(stdout || '{}');
		return {
			text: normalizeText(parsed.text),
			confidence: Number(parsed.confidence || 0),
		};
	} catch (error) {
		if (error?.killed) {
			throw new AppError('OCR processing timed out', 504);
		}

		const stderr = String(error?.stderr || '').trim();
		const message = stderr
			? `Failed to process OCR image: ${stderr}`
			: `Failed to process OCR image using ${OCR_PYTHON_CMD}`;
		throw new AppError(message, 500);
	}
}

function extractStructuredFields(ocrText) {
	const text = normalizeText(ocrText);
	const lines = text
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
	const expiryLabelRegex = /(?:exp(?:iry|\.)?|use\s*before|best\s*before)/i;
	const mfgRegex = /\b(?:mfg|manufactur(?:ed|ing|er)|mfd|packed\s*on|dom)\b/i;

	const getExpiryCandidateFromLabel = () => {
		for (let index = 0; index < lines.length; index += 1) {
			const line = lines[index];
			if (!expiryLabelRegex.test(line)) continue;

			const inlineCandidate = normalizeExpiryCandidate(line);
			if (inlineCandidate) return inlineCandidate;

			for (let offset = 1; offset <= 4; offset += 1) {
				const nextLine = lines[index + offset] || '';
				if (!nextLine || expiryLabelRegex.test(nextLine)) continue;
				const nextCandidate = normalizeExpiryCandidate(nextLine);
				if (nextCandidate) return nextCandidate;
			}
		}

		return '';
	};

	const dosageMatch = text.match(/\b\d+(?:\.\d+)?\s?(?:mg|g|mcg|ml|iu|%)\b/i);
	const directIsoInText =
		text.match(/\b(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/) ||
		text.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/);
	const expiryCandidate =
		(directIsoInText ? normalizeExpiryCandidate(directIsoInText[0]) : '') ||
		getExpiryCandidateFromLabel() ||
		lines
			.filter((line) => !mfgRegex.test(line))
			.map((line) => normalizeExpiryCandidate(line))
			.find(Boolean) ||
		normalizeExpiryCandidate(text);
	const batchLine = lines.find((line) => /\b(batch|lot|b\.\s*no|bno|bn)\b/i.test(line)) || '';
	const batchCandidate = batchLine
		? batchLine.match(/(?:batch|lot|b\.\s*no|bno|bn)[^A-Z0-9]{0,10}([A-Z0-9]{4,})/i)?.[1] ||
			batchLine.split(/\s+/).filter((part) => /[A-Z0-9]{4,}/i.test(part)).pop() ||
			''
		: lines
			.flatMap((line) => line.match(/[A-Z0-9]{4,}/gi) || [])
			.find((token) =>
				!/^\d{6,8}$/.test(token) &&
				/[A-Z]/i.test(token) &&
				/\d/.test(token) &&
				!/\d+(?:mg|g|mcg|ml|iu|%)$/i.test(token)
			) || '';
	const manufacturerLine = lines.find((line) =>
		/(?:manufactured\s*by|manufacturer|mfg\.\s*by|sun\s*pharma|pharma|labs?|limited|ltd\.?)/i.test(line)
	) || lines[lines.length - 1] || '';

	const medicineLine = lines.find((line) =>
		line.length >= 3 && !isMetadataLine(line) && !/^[\d\s\-\/.]+$/.test(line)
	) || '';

	return {
		medicineName: safeField(medicineLine, 'Unknown Medicine'),
		dosage: safeField(dosageMatch?.[0], 'Not specified'),
		expiryDate: safeField(toIsoLikeDate(expiryCandidate || ''), 'Not detected'),
		manufacturer: safeField(manufacturerLine, 'Not detected'),
		batchNo: safeField(batchCandidate, 'Not detected'),
	};
}

export async function scanMedicineLabel(streamUrl) {
	const candidates = buildImageUrlCandidates(streamUrl);
	let imagePath = '';
	let lastFetchError;

	for (const candidate of candidates) {
		try {
			imagePath = await downloadImageToTempFile(candidate);
			break;
		} catch (error) {
			lastFetchError = error;
		}
	}

	if (!imagePath) {
		throw new AppError(
			`Unable to fetch image from stream URL${lastFetchError?.message ? `: ${lastFetchError.message}` : ''}`,
			502
		);
	}

	try {
		const ocrResult = await runPythonOCR(imagePath);
		const fields = extractStructuredFields(ocrResult.text);
		const status = inferStatusFromExpiry(fields.expiryDate, ocrResult.confidence);

		return {
			...fields,
			name: fields.medicineName,
			expiry: fields.expiryDate,
			quantity: 1,
			status,
			confidence: ocrResult.confidence,
			rawText: ocrResult.text,
		};
	} finally {
		await fs.unlink(imagePath).catch(() => undefined);
	}
}

export async function scanMedicineLabelFromBase64(imageBase64) {
	const imagePath = await writeBase64ImageToTempFile(imageBase64);

	try {
		const ocrResult = await runPythonOCR(imagePath);
		const fields = extractStructuredFields(ocrResult.text);
		const status = inferStatusFromExpiry(fields.expiryDate, ocrResult.confidence);

		return {
			...fields,
			name: fields.medicineName,
			expiry: fields.expiryDate,
			quantity: 1,
			status,
			confidence: ocrResult.confidence,
			rawText: ocrResult.text,
		};
	} finally {
		await fs.unlink(imagePath).catch(() => undefined);
	}
}

export async function scanMedicineLabelFromBuffer(imageBuffer, mimeType = 'image/jpeg') {
	const ext = String(mimeType || '').toLowerCase().includes('png')
		? '.png'
		: String(mimeType || '').toLowerCase().includes('webp')
			? '.webp'
			: '.jpg';
	const imagePath = await writeBufferToTempFile(imageBuffer, ext);

	try {
		const ocrResult = await runPythonOCR(imagePath);
		const fields = extractStructuredFields(ocrResult.text);
		const status = inferStatusFromExpiry(fields.expiryDate, ocrResult.confidence);

		return {
			...fields,
			name: fields.medicineName,
			expiry: fields.expiryDate,
			quantity: 1,
			status,
			confidence: ocrResult.confidence,
			rawText: ocrResult.text,
		};
	} finally {
		await fs.unlink(imagePath).catch(() => undefined);
	}
}
