import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
	{
		medicine: {
			type: String,
			required: true,
			trim: true,
		},
		times: {
			type: [String],
			required: true,
			default: [],
		},
		dosage: {
			type: String,
			required: true,
			trim: true,
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	}
);

export default mongoose.model('Schedule', scheduleSchema);
