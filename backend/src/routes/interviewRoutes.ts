import { Router } from 'express';
import { scheduleInterview, submitInterviewFeedback, getInterviews } from '../controllers/interviewController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/', authenticate, getInterviews);
router.post('/', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), scheduleInterview);
router.post('/:id/feedback', authenticate, submitInterviewFeedback);

export default router;
