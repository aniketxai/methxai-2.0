import express from 'express';
import { createInteraction, getInteractions } from '../controllers/interactionController.js';

const router = express.Router();

router.get('/', getInteractions);
router.post('/', createInteraction);

export default router;
