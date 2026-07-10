import { Router } from 'express';
import { uploadResume, getResumeById, getResumesByCandidate, deleteResume, upload } from '../controllers/resumeController';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/upload', authenticate, upload.single('resume'), uploadResume);
router.get('/candidate/:candidateId', authenticate, getResumesByCandidate);
router.get('/:id', authenticate, getResumeById);
router.delete('/:id', authenticate, deleteResume);

export default router;
