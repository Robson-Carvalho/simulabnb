import { Router } from 'express';
import {
  addTopicController,
  applyEditalController,
  createDisciplineController,
  listDisciplinesController,
  updateDisciplineController
} from '../controllers/discipline.controller';
import { validateRequest } from '../middlewares/validate.middleware';
import {
  createDisciplineSchema,
  createTopicSchema,
  disciplineIdParamSchema,
  updateDisciplineSchema
} from '../schemas/discipline.schema';

const router = Router();

router.get('/', listDisciplinesController);
router.post('/apply-edital', applyEditalController);
router.post('/', validateRequest({ body: createDisciplineSchema }), createDisciplineController);
router.patch(
  '/:id',
  validateRequest({ params: disciplineIdParamSchema, body: updateDisciplineSchema }),
  updateDisciplineController
);
router.post(
  '/:id/topics',
  validateRequest({ params: disciplineIdParamSchema, body: createTopicSchema }),
  addTopicController
);

export default router;
