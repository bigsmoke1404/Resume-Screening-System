import { Router } from 'express';
import { getJobs, getJobById, createJob, updateJob, deleteJob, duplicateJob } from '../controllers/jobController';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createJobSchema, updateJobSchema } from '../validators/job.validator';

const router = Router();

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), validate(createJobSchema), createJob);
router.patch('/:id', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), validate(updateJobSchema), updateJob);
router.delete('/:id', authenticate, authorize('RECRUITER', 'ADMIN'), deleteJob);
router.post('/:id/duplicate', authenticate, authorize('RECRUITER', 'ADMIN', 'HR'), duplicateJob);

export default router;
