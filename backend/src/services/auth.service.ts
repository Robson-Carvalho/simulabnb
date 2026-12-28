import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../middlewares/error.middleware';
import type { AuthUser } from '../middlewares/auth.middleware';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';
import { generateId, usersStore, type UserRecord } from './store.service';

let seedInitialized = false;

async function ensureDemoUser(): Promise<void> {
  if (seedInitialized) return;
  seedInitialized = true;

  if (env.NODE_ENV !== 'production' && usersStore.length === 0) {
    const passwordHash = await bcrypt.hash('SimulaBNB@2027', env.SALT_ROUNDS);
    usersStore.push({
      id: 'usr_demo_bnb',
      name: 'Candidato BNB',
      email: 'estudante@simulabnb.com.br',
      passwordHash,
      role: 'student',
      createdAt: new Date().toISOString()
    });
  }
}

function signAuthToken(user: UserRecord): string {
  const payload: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };

  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn']
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
}

export async function registerUser(input: RegisterInput): Promise<{
  token: string;
  user: AuthUser;
}> {
  await ensureDemoUser();

  const existing = usersStore.find((u) => u.email === input.email);
  if (existing) {
    throw new AppError('Ja existe uma conta cadastrada com este e-mail.', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(input.password, env.SALT_ROUNDS);
  const newUser: UserRecord = {
    id: generateId('usr'),
    name: input.name,
    email: input.email,
    passwordHash,
    role: 'student',
    createdAt: new Date().toISOString()
  };

  usersStore.push(newUser);

  const token = signAuthToken(newUser);
  return {
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    }
  };
}

export async function loginUser(input: LoginInput): Promise<{
  token: string;
  user: AuthUser;
}> {
  await ensureDemoUser();

  const user = usersStore.find((u) => u.email === input.email);
  if (!user) {
    throw new AppError('E-mail ou senha invalidos.', 401, 'INVALID_CREDENTIALS');
  }

  const validPassword = await bcrypt.compare(input.password, user.passwordHash);
  if (!validPassword) {
    throw new AppError('E-mail ou senha invalidos.', 401, 'INVALID_CREDENTIALS');
  }

  const token = signAuthToken(user);
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}
