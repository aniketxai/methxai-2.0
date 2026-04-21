import Medicine from '../models/Medicine.js';

export async function addMedicine(payload) {
	const medicine = await Medicine.create(payload);
	return medicine;
}

export async function listMedicines() {
	return Medicine.find().sort({ createdAt: -1 });
}

export async function deleteMedicineById(id) {
	return Medicine.findByIdAndDelete(id);
}
