import { Router } from 'express';
import {
  createScheduleController,
  deleteScheduleController,
  listScheduleController,
  updateScheduleController
} from '../controllers/schedule.controller';
import { validateRequest } from '../middlewares/validate.middleware';
import {
  createScheduleItemSchema,
  scheduleIdParamSchema,
  updateScheduleItemSchema
} from '../schemas/schedule.schema';

const router = Router();

router.get('/', listScheduleController);
router.post('/', validateRequest({ body: createScheduleItemSchema }), createScheduleController);
router.patch(
  '/:id',
  validateRequest({ params: scheduleIdParamSchema, body: updateScheduleItemSchema }),
  updateScheduleController
);
router.delete(
  '/:id',
  validateRequest({ params: scheduleIdParamSchema }),
  deleteScheduleController
);

export default router;
