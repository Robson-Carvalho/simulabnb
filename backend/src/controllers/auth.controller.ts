import type { NextFunction, Request, Response } from 'express';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';
import { loginUser, registerUser } from '../services/auth.service';

export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await registerUser(req.body as RegisterInput);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await loginUser(req.body as LoginInput);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export function meController(req: Request, res: Response): void {
  res.status(200).json({ user: req.user });
}
