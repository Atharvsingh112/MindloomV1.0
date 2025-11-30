// TODO: Remove unused imports if not needed, or install missing packages
// import jwt from 'jsonwebtoken';
// import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { getUserByEmail, createUser, getUser } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface AuthUser {
  userId: string;
  email: string;
  plan: 'free' | 'paid';
}

export async function hashPassword(password: string): Promise<string> {
  throw new Error('Password hashing not implemented. Supabase Auth handles passwords.');
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  throw new Error('Password comparison not implemented. Supabase Auth handles passwords.');
}

export function signJwt(payload: any): string {
  throw new Error('JWT signing not implemented. Supabase Auth handles sessions.');
}

export function verifyJwt(token: string): any {
  throw new Error('JWT verification not implemented. Supabase Auth handles sessions.');
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  
  if (!token) return null;
  
  const user = verifyJwt(token);
  if (!user) return null;
  
  // Verify user still exists in database
  const dbUser = await getUser(user.userId);
  if (!dbUser) return null;
  
  return user;
}

export async function signIn(email: string, password: string): Promise<{ success: boolean; user?: AuthUser; error?: string }> {
  const user = await getUserByEmail(email);
  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  const isValid = await comparePassword(password, user.password);
  if (!isValid) {
    return { success: false, error: 'Invalid email or password' };
  }

  const authUser: AuthUser = {
    userId: user.userId,
    email: user.email,
    plan: user.plan,
  };

  return { success: true, user: authUser };
}

export async function signUp(email: string, password: string): Promise<{ success: boolean; user?: AuthUser; error?: string }> {
  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    return { success: false, error: 'Email already registered' };
  }

  const hashedPassword = await hashPassword(password);
  const user = await createUser({
    email,
    password: hashedPassword,
    plan: 'free',
    usage: {
      summaries: 0,
      youtube: 0,
      flashcards: 0,
      mindmaps: 0,
      diagrams: 0,
    },
  });

  const authUser: AuthUser = {
    userId: user.userId,
    email: user.email,
    plan: user.plan,
  };

  return { success: true, user: authUser };
}

