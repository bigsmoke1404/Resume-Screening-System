import { Router } from 'express';
import { createApplication, getApplications, updateApplicationStatus, getAiAnalysis } from '../controllers/applicationController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticate, createApplication);
router.get('/', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), getApplications);
router.patch('/:id/status', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), updateApplicationStatus);
router.get('/:id/ai-analysis', authenticate, getAiAnalysis);

export default router;
