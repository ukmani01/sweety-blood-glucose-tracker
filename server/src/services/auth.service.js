import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import {
  createUser,
  findUserByEmailSafe,
  findUserByEmailWithPassword,
  findUserByIdSafe,
} from '../repositories/user.repository.js';

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await findUserByEmailSafe(normalizedEmail);

  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  const user = await createUser({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
  });

  const token = signAccessToken(user);
  return { user, token };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const userRecord = await findUserByEmailWithPassword(normalizedEmail);

  if (!userRecord) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, userRecord.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  // Strip passwordHash before returning
  const user = {
    id: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    createdAt: userRecord.createdAt,
    updatedAt: userRecord.updatedAt,
  };

  const token = signAccessToken(user);
  return { user, token };
}

export async function getCurrentUser(userId) {
  const user = await findUserByIdSafe(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return user;
}
