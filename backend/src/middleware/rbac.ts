import { Request, Response, NextFunction } from 'express';
import { UserRole, Permission, ROLE_PERMISSIONS } from '../types';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { prisma } from '../db/prisma';
import logger from '../utils/logger';

export function requireRole(...roles: UserRole[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      await logAccess(undefined, AUDIT_ACTIONS.UNAUTHORIZED_ACCESS_ATTEMPT, 'RBAC', req.ipAddress ?? 'unknown');
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      await logAccess(req.user.id, AUDIT_ACTIONS.PERMISSION_DENIED, 'RBAC', req.ipAddress ?? 'unknown');
      res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      return;
    }

    next();
  };
}

export function requirePermission(...permissions: Permission[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      await logAccess(undefined, AUDIT_ACTIONS.UNAUTHORIZED_ACCESS_ATTEMPT, 'PERMISSION_CHECK', req.ipAddress ?? 'unknown');
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];
    const hasPermission = permissions.some((perm) => userPermissions.includes(perm));

    if (!hasPermission) {
      await logAccess(req.user.id, AUDIT_ACTIONS.PERMISSION_DENIED, 'PERMISSION_CHECK', req.ipAddress ?? 'unknown');
      res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      return;
    }

    next();
  };
}

export function requireResourceOwner(resourceType: 'patient' | 'doctor' | 'nurse') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const resourceId = req.params.id as string | undefined;
    if (!resourceId) {
      res.status(400).json({ error: 'Resource ID is required' });
      return;
    }

    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    try {
      let isOwner = false;

      if (resourceType === 'patient' && req.user.role === UserRole.PATIENT) {
        const patient = await prisma.patient.findUnique({ where: { id: resourceId }, select: { user_id: true } });
        isOwner = patient?.user_id === req.user.id;
      } else if (resourceType === 'doctor' && req.user.role === UserRole.DOCTOR) {
        const doctor = await prisma.doctor.findUnique({ where: { id: resourceId }, select: { user_id: true } });
        isOwner = doctor?.user_id === req.user.id;
      } else if (resourceType === 'nurse' && req.user.role === UserRole.NURSE) {
        const nurse = await prisma.nurse.findUnique({ where: { id: resourceId }, select: { user_id: true } });
        isOwner = nurse?.user_id === req.user.id;
      }

      if (!isOwner) {
        await logAccess(req.user.id, AUDIT_ACTIONS.UNAUTHORIZED_ACCESS_ATTEMPT, `${resourceType}:${resourceId}`, req.ipAddress ?? 'unknown');
        res.status(403).json({ error: 'Forbidden: You do not have access to this resource' });
        return;
      }

      next();
    } catch (error) {
      logger.error('Resource owner check error', { error });
      res.status(500).json({ error: 'Authorization check failed' });
    }
  };
}

export async function isDoctorOfPatient(doctorId: string, patientId: string): Promise<boolean> {
  try {
    const triage = await prisma.triage.findFirst({
      where: { doctor_id: doctorId, patient_id: patientId },
      select: { id: true },
    });
    return !!triage;
  } catch {
    return false;
  }
}

export const requireNurse = () => requireRole(UserRole.NURSE, UserRole.ADMIN);
export const requireDoctor = () => requireRole(UserRole.DOCTOR, UserRole.ADMIN);
export const requireSecretary = () => requireRole(UserRole.SECRETARY, UserRole.ADMIN);
export const requirePatient = () => requireRole(UserRole.PATIENT);
export const requireAdmin = () => requireRole(UserRole.ADMIN);
