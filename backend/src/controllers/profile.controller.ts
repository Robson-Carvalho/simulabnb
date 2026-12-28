import type { NextFunction, Request, Response } from 'express';
import type { ChangePasswordInput, UpdateProfileInput } from '../schemas/profile.schema';
import {
  changePassword,
  clearStudyHistory,
  getProfile,
  resetAllStudyData,
  updateProfile
} from '../services/profile.service';

export async function getProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await getProfile(req.user?.id);
    res.status(200).json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function updateProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await updateProfile(req.body as UpdateProfileInput, req.user?.id);
    res.status(200).json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function changePasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await changePassword(req.body as ChangePasswordInput, req.user?.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function clearHistoryController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await clearStudyHistory();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function resetStudyDataController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await resetAllStudyData();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
