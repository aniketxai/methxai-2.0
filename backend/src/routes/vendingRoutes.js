import express from 'express';
import { dispenseMedicine } from '../controllers/vendingController.js';

const router = express.Router();

router.post('/dispense', dispenseMedicine);

export default router;
