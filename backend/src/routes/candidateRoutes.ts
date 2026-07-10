import { Router } from 'express';
import { getCandidates, getCandidateById, updateCandidate, searchCandidates } from '../controllers/candidateController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/search', authenticate, searchCandidates);
router.get('/', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), getCandidates);
router.get('/:id', authenticate, getCandidateById);
router.patch('/:id', authenticate, updateCandidate);

export default router;
