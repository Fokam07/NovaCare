import { prisma } from '../db/prisma';
import { AccessLog } from '../types';

// ── Log Access Action ──────────────────────────────
export async function logAccess(
  userId: string | undefined,
  action: string,
  entity: string,
  ipAddress: string,
): Promise<AccessLog | null> {
  try {
    const log = await prisma.accessLog.create({
      data: {
        user_id: userId || null,
        action,
        entity,
        ip_address: ipAddress,
        timestamp: new Date(),
      },
    });

    return log as unknown as AccessLog;
  } catch (error) {
    console.error('Error logging access:', error);
    return null;
  }
}

// ── Get User Access History ────────────────────────
export async function getUserAccessHistory(userId: string, limit: number = 100): Promise<AccessLog[]> {
  try {
    const logs = await prisma.accessLog.findMany({
      where: { user_id: userId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return logs as unknown as AccessLog[];
  } catch (error) {
    console.error('Error fetching access history:', error);
    return [];
  }
}

// ── Get All Access Logs (Admin Only) ───────────────
export async function getAllAccessLogs(limit: number = 1000): Promise<AccessLog[]> {
  try {
    const logs = await prisma.accessLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return logs as unknown as AccessLog[];
  } catch (error) {
    console.error('Error fetching access logs:', error);
    return [];
  }
}

// ── Get Access Logs by Entity ──────────────────────
export async function getAccessLogsByEntity(entity: string, limit: number = 500): Promise<AccessLog[]> {
  try {
    const logs = await prisma.accessLog.findMany({
      where: { entity },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return logs as unknown as AccessLog[];
  } catch (error) {
    console.error('Error fetching entity logs:', error);
    return [];
  }
}

// ── Get Suspicious Activity (Multiple failed logins, rapid actions) ─────
export async function getSuspiciousActivity(
  hours: number = 1,
): Promise<Array<{ user_id: string; count: number; actions: string[] }>> {
  try {
    const timeThreshold = new Date(Date.now() - hours * 60 * 60 * 1000);

    const logs = await prisma.accessLog.findMany({
      where: {
        timestamp: {
          gte: timeThreshold,
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    // Group by user_id and count
    const grouped = new Map<string, { count: number; actions: Set<string> }>();

    for (const log of logs) {
      const userId = log.user_id || 'unknown';
      if (!grouped.has(userId)) {
        grouped.set(userId, { count: 0, actions: new Set() });
      }
      const entry = grouped.get(userId)!;
      entry.count++;
      entry.actions.add(log.action);
    }

    // Filter suspicious activity (>50 actions in the period)
    const suspicious = Array.from(grouped.entries())
      .filter(([, data]) => data.count > 50)
      .map(([userId, data]) => ({
        user_id: userId,
        count: data.count,
        actions: Array.from(data.actions),
      }))
      .sort((a, b) => b.count - a.count);

    return suspicious;
  } catch (error) {
    console.error('Error fetching suspicious activity:', error);
    return [];
  }
}

// ── Delete Old Logs (Retention Policy) ────────────
export async function deleteOldAccessLogs(daysOld: number = 90): Promise<number> {
  try {
    const threshold = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);

    const result = await prisma.accessLog.deleteMany({
      where: {
        timestamp: {
          lt: threshold,
        },
      },
    });

    return result.count;
  } catch (error) {
    console.error('Error deleting old logs:', error);
    return 0;
  }
}

// ── Log System Action ──────────────────────────────
export async function logSystemAction(
  action: string,
  entity: string,
  details: any,
  ipAddress: string,
): Promise<void> {
  try {
    await logAccess(undefined, action, entity, ipAddress);
    console.log(`[SYSTEM] ${action} on ${entity}:`, details);
  } catch (error) {
    console.error('Error logging system action:', error);
  }
}

// ── Audit Trail for Sensitive Operations ────────
export const AUDIT_ACTIONS = {
  // Authentication
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILED: 'LOGIN_FAILED',
  LOGOUT: 'LOGOUT',
  TOKEN_REFRESH: 'TOKEN_REFRESH',

  // User Management
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  ROLE_CHANGED: 'ROLE_CHANGED',

  // Patient Data
  PATIENT_CREATED: 'PATIENT_CREATED',
  PATIENT_UPDATED: 'PATIENT_UPDATED',
  PATIENT_VIEWED: 'PATIENT_VIEWED',
  VITAL_SIGNS_CREATED: 'VITAL_SIGNS_CREATED',
  VITAL_SIGNS_VIEWED: 'VITAL_SIGNS_VIEWED',

  // Medical Operations
  TRIAGE_CREATED: 'TRIAGE_CREATED',
  TRIAGE_UPDATED: 'TRIAGE_UPDATED',
  CONSULTATION_CREATED: 'CONSULTATION_CREATED',
  CONSULTATION_UPDATED: 'CONSULTATION_UPDATED',
  DIAGNOSTIC_ADDED: 'DIAGNOSTIC_ADDED',
  PRESCRIPTION_ADDED: 'PRESCRIPTION_ADDED',

  // Admin Operations
  SYSTEM_CONFIG_CHANGED: 'SYSTEM_CONFIG_CHANGED',
  ACCESS_LOG_VIEWED: 'ACCESS_LOG_VIEWED',
  DATABASE_BACKUP: 'DATABASE_BACKUP',

  // Security
  UNAUTHORIZED_ACCESS_ATTEMPT: 'UNAUTHORIZED_ACCESS_ATTEMPT',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
};
