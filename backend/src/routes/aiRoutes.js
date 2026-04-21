import express from 'express';
import multer from 'multer';
import { analyzeOCR, scanOCRFromStream, scanOCRFromUpload } from '../controllers/aiController.js';

const router = express.Router();
const upload = multer({
	storage: multer.memoryStorage(),
	limits: {
		fileSize: 12 * 1024 * 1024,
	},
});

router.post('/analyze', analyzeOCR);
router.post('/scan', upload.single('image'), scanOCRFromStream);
router.post('/scan-image', upload.single('image'), scanOCRFromStream);
router.post('/scan-stream', upload.single('image'), scanOCRFromStream);

export default router;
