import express from 'express';
import { createSchedule, getSchedule } from '../controllers/scheduleController.js';

const router = express.Router();

router.get('/', getSchedule);
router.post('/', createSchedule);

export default router;
