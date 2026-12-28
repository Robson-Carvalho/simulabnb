import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { getDb } from '../config/database';
import { env } from '../config/env';
import { users } from '../db/schema';
import type { AuthUser } from '../middlewares/auth.middleware';
import { AppError } from '../middlewares/error.middleware';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';

function signAuthToken(user: AuthUser): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn']
  };

  return jwt.sign(user, env.JWT_SECRET, options);
}

export async function registerUser(input: RegisterInput): Promise<{
  token: string;
  user: AuthUser;
}> {
  const db = getDb();
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);

  if (existing) {
    throw new AppError('Ja existe uma conta cadastrada com este e-mail.', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(input.password, env.SALT_ROUNDS);

  const [created] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'student'
    })
    .returning();

  const authUser: AuthUser = {
    id: created.id,
    name: created.name,
    email: created.email,
    role: created.role === 'admin' ? 'admin' : 'student'
  };

  return {
    token: signAuthToken(authUser),
    user: authUser
  };
}

export async function loginUser(input: LoginInput): Promise<{
  token: string;
  user: AuthUser;
}> {
  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1);

  if (!user) {
    throw new AppError('E-mail ou senha invalidos.', 401, 'INVALID_CREDENTIALS');
  }

  const validPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!validPassword) {
    throw new AppError('E-mail ou senha invalidos.', 401, 'INVALID_CREDENTIALS');
  }

  const authUser: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'student'
  };

  return {
    token: signAuthToken(authUser),
    user: authUser
  };
}
