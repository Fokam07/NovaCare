import { prisma } from '../db/prisma';
import { hashPassword, comparePassword } from '../utils/password';
import { encryptUserData, decryptUserData } from '../utils/crypto';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';

// ── Create User ────────────────────────────────────
export async function createUser(
  email: string,
  password: string,
  nom: string,
  prenom: string,
  role: string,
  ipAddress: string,
) {
  try {
    const hashedPassword = await hashPassword(password);
    const encryptedUserData = encryptUserData({ nom, prenom });

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        nom: encryptedUserData.nom,
        prenom: encryptedUserData.prenom,
        role: role as any,
      },
    });

    await logAccess(user.id, AUDIT_ACTIONS.USER_CREATED, 'users', ipAddress);
    return decryptUserData(user) as any;
  } catch (error: any) {
    if (error.code === 'P2002') {
      throw new Error('Email already exists');
    }
    throw error;
  }
}

// ── Authenticate User ──────────────────────────────
export async function authenticateUser(email: string, password: string, ipAddress: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      await logAccess(undefined, AUDIT_ACTIONS.LOGIN_FAILED, 'users', ipAddress);
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      await logAccess(user.id, AUDIT_ACTIONS.LOGIN_FAILED, 'users', ipAddress);
      throw new Error('Invalid credentials');
    }

    await logAccess(user.id, AUDIT_ACTIONS.LOGIN_SUCCESS, 'users', ipAddress);

    return decryptUserData(user) as any;
  } catch (error) {
    logger.error('Error authenticating user', { error });
    throw error;
  }
}

// ── Get User by Email ──────────────────────────────
export async function getUserByEmail(email: string) {
  try {
    return await prisma.user.findUnique({ where: { email } });
  } catch (error) {
    logger.error('Error fetching user by email', { error });
    return null;
  }
}

// ── Get User by ID ────────────────────────────────
export async function getUserById(id: string) {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? decryptUserData(user) : null;
  } catch (error) {
    logger.error('Error fetching user by id', { error });
    return null;
  }
}

// ── Get All Users ─────────────────────────────────
export async function getAllUsers() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { created_at: 'desc' },
    });
    return users.map(u => decryptUserData(u));
  } catch (error) {
    logger.error('Error fetching users', { error });
    return [];
  }
}

// ── Get Users by Role ──────────────────────────────
export async function getUsersByRole(role: string) {
  try {
    return await prisma.user.findMany({
      where: { role: role as any },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching users by role', { error });
    return [];
  }
}

// ── Update User ────────────────────────────────────
export async function updateUser(
  id: string,
  data: any,
  ipAddress: string,
) {
  try {
    // Encrypt sensitive fields if provided
    const updateData = { ...data };
    if (updateData.nom || updateData.prenom) {
      const encryptedData = encryptUserData({
        nom: updateData.nom,
        prenom: updateData.prenom,
      });
      if (updateData.nom) updateData.nom = encryptedData.nom;
      if (updateData.prenom) updateData.prenom = encryptedData.prenom;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    await logAccess(id, AUDIT_ACTIONS.USER_UPDATED, `users:${id}`, ipAddress);
    return decryptUserData(user);
  } catch (error) {
    logger.error('Error updating user', { error });
    throw error;
  }
}

// ── Delete User ────────────────────────────────────
export async function deleteUser(id: string, ipAddress: string): Promise<boolean> {
  try {
    await prisma.user.delete({ where: { id } });
    await logAccess(id, AUDIT_ACTIONS.USER_DELETED, `users:${id}`, ipAddress);
    return true;
  } catch (error) {
    logger.error('Error deleting user', { error });
    return false;
  }
}

// ── Change Password ────────────────────────────────
export async function changePassword(
  id: string,
  oldPassword: string,
  newPassword: string,
  ipAddress: string,
) {
  try {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new Error('User not found');
    }

    const isPasswordValid = await comparePassword(oldPassword, user.password);

    if (!isPasswordValid) {
      await logAccess(id, AUDIT_ACTIONS.USER_UPDATED, `users:${id}`, ipAddress);
      throw new Error('Invalid old password');
    }

    const hashedNewPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });

    await logAccess(id, AUDIT_ACTIONS.USER_UPDATED, `users:${id}`, ipAddress);
    return true;
  } catch (error) {
    logger.error('Error changing password', { error });
    throw error;
  }
}

// ── Reset Password (Admin) ─────────────────────────
export async function resetUserPassword(
  id: string,
  newPassword: string,
  ipAddress: string,
) {
  try {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new Error('User not found');
    }

    const hashedNewPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });

    await logAccess(id, AUDIT_ACTIONS.USER_UPDATED, `users:${id}`, ipAddress);
    logger.info(`Admin reset password for user: ${user.email}`);
    return true;
  } catch (error) {
    logger.error('Error resetting password', { error });
    throw error;
  }
}

// ── Count Users by Role ────────────────────────────
export async function countUsersByRole() {
  try {
    const roles = ['ADMIN', 'DOCTOR', 'NURSE', 'PATIENT'];
    const counts: Record<string, number> = {};

    for (const role of roles) {
      counts[role] = await prisma.user.count({
        where: { role: role as any },
      });
    }

    return counts;
  } catch (error) {
    logger.error('Error counting users', { error });
    return {};
  }
}
