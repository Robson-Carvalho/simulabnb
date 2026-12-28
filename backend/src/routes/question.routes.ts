import { Router } from 'express';
import multer from 'multer';
import {
  answerQuestionController,
  confirmImportController,
  createQuestionController,
  importBnb2022ExamController,
  importBnbFgvPackController,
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
router.post('/import/bnb-fgv-pack', importBnbFgvPackController);
router.post('/import/bnb-2022-exam', importBnb2022ExamController);

export default router;
