import { Router } from 'express';
import {
  createMockExamController,
  getMockExamController,
  listMockExamsController,
  submitMockExamController
} from '../controllers/mockExam.controller';
import { validateRequest } from '../middlewares/validate.middleware';
import {
  createMockExamSchema,
  mockExamIdParamSchema,
  submitMockExamSchema
} from '../schemas/mockExam.schema';

const router = Router();

router.get('/', listMockExamsController);
router.post('/', validateRequest({ body: createMockExamSchema }), createMockExamController);
router.get(
  '/:id',
  validateRequest({ params: mockExamIdParamSchema }),
  getMockExamController
);
router.post(
  '/:id/submit',
  validateRequest({ params: mockExamIdParamSchema, body: submitMockExamSchema }),
  submitMockExamController
);

export default router;
