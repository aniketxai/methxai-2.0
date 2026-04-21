import express from 'express';
import { createVitals, getVitalsHistory } from '../controllers/vitalsController.js';

const router = express.Router();

router.get('/', getVitalsHistory);
router.post('/', createVitals);

export default router;
