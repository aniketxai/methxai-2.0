const keywordTimes = {
	morning: '08:00',
	noon: '13:00',
	afternoon: '15:00',
	evening: '19:00',
	night: '21:00',
	bedtime: '22:00',
};

function normalizeTimeMatch(value) {
	const clean = value.toLowerCase().replace(/\s+/g, '');
	const match = clean.match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/);
	if (!match) return null;

	let hour = Number(match[1]);
	const minute = Number(match[2] ?? '0');
	const meridiem = match[3];

	if (minute > 59 || hour > 23 || hour < 0) return null;

	if (meridiem === 'pm' && hour < 12) hour += 12;
	if (meridiem === 'am' && hour === 12) hour = 0;

	if (hour > 23) return null;
	return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function parseScheduleInstruction(instruction) {
	const text = instruction.trim();
	const times = new Set();

	const timeMatches = text.match(/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)?\b/gi) || [];
	for (const match of timeMatches) {
		const normalized = normalizeTimeMatch(match);
		if (normalized) times.add(normalized);
	}

	const lowered = text.toLowerCase();
	for (const [keyword, time] of Object.entries(keywordTimes)) {
		if (lowered.includes(keyword)) times.add(time);
	}

	if (lowered.includes('twice daily') || lowered.includes('2 times')) {
		times.add('09:00');
		times.add('21:00');
	}

	if (lowered.includes('thrice daily') || lowered.includes('3 times')) {
		times.add('08:00');
		times.add('14:00');
		times.add('20:00');
	}

	if (times.size === 0) {
		times.add('09:00');
	}

	const medicineMatch = text.match(/(?:take|tablet|capsule|syrup)?\s*([a-zA-Z][a-zA-Z0-9\-\s]{1,40})/i);
	const medicine = medicineMatch?.[1]?.trim() || 'Unknown Medicine';

	return {
		medicine,
		times: Array.from(times).sort(),
		dosage: text,
	};
}

function timeBucket(time) {
	const hour = Number(String(time || '').split(':')[0]);
	if (!Number.isFinite(hour)) return 'afternoon';
	if (hour < 12) return 'morning';
	if (hour < 18) return 'afternoon';
	return 'night';
}

function toLabel(time) {
	const [hourRaw, minuteRaw] = String(time || '09:00').split(':');
	let hour = Number(hourRaw);
	const minute = String(minuteRaw || '00').padStart(2, '0');
	if (!Number.isFinite(hour)) hour = 9;

	const suffix = hour >= 12 ? 'PM' : 'AM';
	hour = hour % 12;
	if (hour === 0) hour = 12;
	return `${String(hour).padStart(2, '0')}:${minute} ${suffix}`;
}

export function buildDailyScheduleFromMedicines(medicines = []) {
	const blocks = [
		{ id: 1, time: 'morning', label: '08:00 AM', medicines: [] },
		{ id: 2, time: 'afternoon', label: '01:00 PM', medicines: [] },
		{ id: 3, time: 'night', label: '09:00 PM', medicines: [] },
	];

	for (const med of medicines) {
		const preferredTime = med?.times?.[0] || '09:00';
		const bucket = timeBucket(preferredTime);
		const block = blocks.find((item) => item.time === bucket) || blocks[1];

		if (block.medicines.length === 0 && med?.times?.[0]) {
			block.label = toLabel(med.times[0]);
		}

		block.medicines.push({
			name: med?.medicine || med?.name || 'Unknown Medicine',
			dosage: med?.dosage || 'As directed',
			taken: false,
		});
	}

	if (blocks.every((b) => b.medicines.length === 0)) {
		blocks[0].medicines.push({ name: 'No medicines scheduled', dosage: '—', taken: false });
	}

	return blocks;
}
