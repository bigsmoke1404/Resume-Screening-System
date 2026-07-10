import { Router } from 'express';
import { getDashboardStats, getHiringTrends, getExperienceDistribution } from '../controllers/analyticsController';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.get('/dashboard', authenticate, getDashboardStats);
router.get('/hiring-trends', authenticate, getHiringTrends);
router.get('/experience-distribution', authenticate, getExperienceDistribution);

export default router;
