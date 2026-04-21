import express from 'express';
import { createMedicine, getMedicines, removeMedicine } from '../controllers/medicineController.js';

const router = express.Router();

router.post('/', createMedicine);
router.get('/', getMedicines);
router.delete('/:id', removeMedicine);

export default router;
