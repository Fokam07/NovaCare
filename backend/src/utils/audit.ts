import { prisma } from '../db/prisma';
import { AccessLog } from '../types';
import logger from './logger';

export async function logAccess(
  userId: string | undefined,
  action: string,
  entity: string,
  ipAddress: string,
): Promise<void> {
  try {
    await prisma.accessLog.create({
      data: { user_id: userId || null, action, entity, ip_address: ipAddress, timestamp: new Date() },
    });
  } catch (error) {
    logger.error('Error logging access', { error });
  }
}

export async function getUserAccessHistory(userId: string, limit = 100): Promise<AccessLog[]> {
  try {
    const logs = await prisma.accessLog.findMany({
      where: { user_id: userId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return logs as unknown as AccessLog[];
  } catch {
    return [];
  }
}

export async function getAllAccessLogs(limit = 1000): Promise<any[]> {
  try {
    const logs = await prisma.accessLog.findMany({
      include: {
        user: {
          select: { nom: true, prenom: true, email: true, id: true }
        }
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return logs;
  } catch {
    return [];
  }
}

export async function getSuspiciousActivity(
  hours = 1,
): Promise<Array<{ user_id: string; count: number; actions: string[] }>> {
  try {
    const timeThreshold = new Date(Date.now() - hours * 60 * 60 * 1000);

    const logs = await prisma.accessLog.findMany({
      where: { timestamp: { gte: timeThreshold } },
      orderBy: { timestamp: 'desc' },
    });

    const grouped = new Map<string, { count: number; actions: Set<string> }>();

    for (const log of logs) {
      const userId = log.user_id || 'unknown';
      if (!grouped.has(userId)) grouped.set(userId, { count: 0, actions: new Set() });
      const entry = grouped.get(userId)!;
      entry.count++;
      entry.actions.add(log.action);
    }

    return Array.from(grouped.entries())
      .filter(([, data]) => data.count > 50)
      .map(([userId, data]) => ({ user_id: userId, count: data.count, actions: Array.from(data.actions) }))
      .sort((a, b) => b.count - a.count);
  } catch {
    return [];
  }
}

export const AUDIT_ACTIONS = {
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILED: 'LOGIN_FAILED',
  LOGOUT: 'LOGOUT',
  TOKEN_REFRESH: 'TOKEN_REFRESH',

  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  ROLE_CHANGED: 'ROLE_CHANGED',

  PATIENT_CREATED: 'PATIENT_CREATED',
  PATIENT_UPDATED: 'PATIENT_UPDATED',
  PATIENT_VIEWED: 'PATIENT_VIEWED',
  VITAL_SIGNS_CREATED: 'VITAL_SIGNS_CREATED',
  VITAL_SIGNS_VIEWED: 'VITAL_SIGNS_VIEWED',

  TRIAGE_CREATED: 'TRIAGE_CREATED',
  TRIAGE_UPDATED: 'TRIAGE_UPDATED',
  CONSULTATION_CREATED: 'CONSULTATION_CREATED',
  CONSULTATION_UPDATED: 'CONSULTATION_UPDATED',
  CONSULTATION_STARTED: 'CONSULTATION_STARTED',
  CONSULTATION_ENDED: 'CONSULTATION_ENDED',
  DIAGNOSTIC_ADDED: 'DIAGNOSTIC_ADDED',
  PRESCRIPTION_ADDED: 'PRESCRIPTION_ADDED',

  SYSTEM_CONFIG_CHANGED: 'SYSTEM_CONFIG_CHANGED',
  ACCESS_LOG_VIEWED: 'ACCESS_LOG_VIEWED',
  DATABASE_BACKUP: 'DATABASE_BACKUP',

  UNAUTHORIZED_ACCESS_ATTEMPT: 'UNAUTHORIZED_ACCESS_ATTEMPT',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
};
