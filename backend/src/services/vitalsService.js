export function classifyVitalsRisk({ temperature, spo2, heart_rate }) {
	if (temperature >= 39 || spo2 < 90 || heart_rate < 45 || heart_rate > 120) {
		return 'high';
	}

	if (temperature >= 37.5 || spo2 < 95 || heart_rate < 55 || heart_rate > 100) {
		return 'medium';
	}

	return 'low';
}
