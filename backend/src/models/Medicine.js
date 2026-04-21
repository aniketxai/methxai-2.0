import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		dosage: {
			type: String,
			required: true,
			trim: true,
		},
		expiry: {
			type: Date,
			required: true,
		},
		quantity: {
			type: Number,
			required: true,
			min: 0,
		},
		status: {
			type: String,
			enum: ['safe', 'warning', 'danger'],
			required: true,
			default: 'safe',
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
	}
);

export default mongoose.model('Medicine', medicineSchema);
