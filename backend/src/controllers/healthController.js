import { successResponse } from '../utils/apiResponse.js';

export function getHealth(req, res) {
	void req;
	return successResponse(res, 'Service is healthy', {
		status: 'ok',
		service: 'methxai-backend',
		timestamp: new Date().toISOString(),
	});
}
