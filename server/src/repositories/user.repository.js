import { prisma } from '../config/prisma.js';

export const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
};

export async function createUser({ name, email, passwordHash }) {
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: SAFE_USER_SELECT,
  });
}

export async function findUserByEmailWithPassword(email) {
  return prisma.user.findUnique({
    where: { email },
    select: {
      ...SAFE_USER_SELECT,
      passwordHash: true,
    },
  });
}

export async function findUserByEmailSafe(email) {
  return prisma.user.findUnique({
    where: { email },
    select: SAFE_USER_SELECT,
  });
}

export async function findUserByIdSafe(id) {
  return prisma.user.findUnique({
    where: { id },
    select: SAFE_USER_SELECT,
  });
}
