import { Router } from 'express';
import { getDashboardAnalyticsController } from '../controllers/analytics.controller';

const router = Router();

router.get('/dashboard', getDashboardAnalyticsController);

export default router;
