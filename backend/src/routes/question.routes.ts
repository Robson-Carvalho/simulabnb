import { Router } from 'express';
import multer from 'multer';
import {
  answerQuestionController,
  confirmImportController,
  createQuestionController,
  listQuestionsController,
  previewImportController
} from '../controllers/question.controller';
import { validateRequest } from '../middlewares/validate.middleware';
import {
  answerQuestionSchema,
  confirmImportSchema,
  createQuestionSchema,
  questionFilterSchema,
  questionIdParamSchema
} from '../schemas/question.schema';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const router = Router();

router.get('/', validateRequest({ query: questionFilterSchema }), listQuestionsController);
router.post('/', validateRequest({ body: createQuestionSchema }), createQuestionController);
router.post(
  '/:id/answer',
  validateRequest({ params: questionIdParamSchema, body: answerQuestionSchema }),
  answerQuestionController
);
router.post('/import/preview', upload.single('file'), previewImportController);
router.post(
  '/import/confirm',
  validateRequest({ body: confirmImportSchema }),
  confirmImportController
);

export default router;
