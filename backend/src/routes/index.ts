import { Router } from 'express';
import analyticsRoutes from './analytics.routes';
import authRoutes from './auth.routes';
import disciplineRoutes from './discipline.routes';
import healthRoutes from './health.routes';
import mockExamRoutes from './mockExam.routes';
import profileRoutes from './profile.routes';
import questionRoutes from './question.routes';
import scheduleRoutes from './schedule.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/disciplines', disciplineRoutes);
router.use('/questions', questionRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/mock-exams', mockExamRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
