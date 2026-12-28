import { Router } from 'express';
import {
  changePasswordController,
  clearHistoryController,
  getProfileController,
  resetStudyDataController,
  updateProfileController
} from '../controllers/profile.controller';
import { optionalAuthenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { changePasswordSchema, updateProfileSchema } from '../schemas/profile.schema';

const router = Router();

router.use(optionalAuthenticate);

router.get('/', getProfileController);
router.patch('/', validateRequest({ body: updateProfileSchema }), updateProfileController);
router.post('/password', validateRequest({ body: changePasswordSchema }), changePasswordController);
router.delete('/history', clearHistoryController);
router.post('/reset-data', resetStudyDataController);

export default router;
