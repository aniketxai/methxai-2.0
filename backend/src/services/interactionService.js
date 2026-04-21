const HIGH_RISK_PAIRS = new Map([
	['warfarin+aspirin', 'High bleeding risk when used together. Medical supervision required.'],
	['sildenafil+nitrate', 'Severe hypotension risk. Avoid concurrent use.'],
	['ibuprofen+naproxen', 'Increased GI and renal adverse effects with duplicate NSAID therapy.'],
]);

const MEDIUM_RISK_PAIRS = new Map([
	['metformin+prednisone', 'May reduce glycemic control. Monitor blood sugar levels.'],
	['paracetamol+alcohol', 'Potential liver stress with repeated combined use.'],
]);

function normalizePair(drug1, drug2) {
	return [drug1, drug2].map((d) => d.trim().toLowerCase()).sort().join('+');
}

export function evaluateInteraction(drug1, drug2) {
	const key = normalizePair(drug1, drug2);

	if (drug1.trim().toLowerCase() === drug2.trim().toLowerCase()) {
		return {
			risk: 'medium',
			message: 'Duplicate medication detected. Verify dosing schedule and necessity.',
		};
	}

	if (HIGH_RISK_PAIRS.has(key)) {
		return { risk: 'high', message: HIGH_RISK_PAIRS.get(key) };
	}

	if (MEDIUM_RISK_PAIRS.has(key)) {
		return { risk: 'medium', message: MEDIUM_RISK_PAIRS.get(key) };
	}

	return {
		risk: 'low',
		message: 'No major interaction found in local rule set. Use clinical database for confirmation.',
	};
}
