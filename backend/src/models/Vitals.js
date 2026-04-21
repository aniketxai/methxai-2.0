import mongoose from 'mongoose';

const vitalsSchema = new mongoose.Schema(
	{
		temperature: {
			type: Number,
			required: true,
		},
		spo2: {
			type: Number,
			required: true,
		},
		heart_rate: {
			type: Number,
			required: true,
		},
		risk: {
			type: String,
			enum: ['low', 'medium', 'high'],
			required: true,
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	}
);

export default mongoose.model('Vitals', vitalsSchema);
