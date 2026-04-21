import mongoose from 'mongoose';

const interactionSchema = new mongoose.Schema(
	{
		drug1: {
			type: String,
			required: true,
			trim: true,
		},
		drug2: {
			type: String,
			required: true,
			trim: true,
		},
		risk: {
			type: String,
			enum: ['low', 'medium', 'high'],
			required: true,
		},
		message: {
			type: String,
			required: true,
			trim: true,
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	}
);

export default mongoose.model('Interaction', interactionSchema);
