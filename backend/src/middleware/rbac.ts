import { Request, Response, NextFunction } from 'express';
import { UserRole, Permission, ROLE_PERMISSIONS } from '../types';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { prisma } from '../db/prisma';

// ── Require Role Middleware ────────────────────────
export function requireRole(...roles: UserRole[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      await logAccess(
        undefined,
        AUDIT_ACTIONS.UNAUTHORIZED_ACCESS_ATTEMPT,
        'RBAC',
        req.ip || 'unknown',
      );

      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      await logAccess(
        req.user.id,
        AUDIT_ACTIONS.PERMISSION_DENIED,
        'RBAC',
        req.ip || 'unknown',
      );

      res.status(403).json({
        error: 'Forbidden: Insufficient permissions',
        required_roles: roles,
        user_role: req.user.role,
      });
      return;
    }

    next();
  };
}

// ── Require Permission Middleware ──────────────────
export function requirePermission(...permissions: Permission[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      await logAccess(
        undefined,
        AUDIT_ACTIONS.UNAUTHORIZED_ACCESS_ATTEMPT,
        'PERMISSION_CHECK',
        req.ip || 'unknown',
      );

      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Get user's permissions from their role
    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];

    // Check if user has at least one of the required permissions
    const hasPermission = permissions.some((perm) => userPermissions.includes(perm));

    if (!hasPermission) {
      await logAccess(
        req.user.id,
        AUDIT_ACTIONS.PERMISSION_DENIED,
        'PERMISSION_CHECK',
        req.ip || 'unknown',
      );

      res.status(403).json({
        error: 'Forbidden: Insufficient permissions',
        required_permissions: permissions,
        user_permissions: userPermissions,
      });
      return;
    }

    next();
  };
}

// ── Resource Owner Check (IDOR Prevention) ────────
export function requireResourceOwner(resourceType: 'patient' | 'doctor' | 'nurse') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const resourceId = typeof req.params.id === 'string' ? req.params.id : undefined;
    if (!resourceId) {
      res.status(400).json({ error: 'Resource ID is required' });
      return;
    }

    try {
      let isOwner = false;

      // Query database to check if user owns this resource (using Prisma)
      if (resourceType === 'patient' && req.user.role === UserRole.PATIENT) {
        const patient = await prisma.patient.findUnique({
          where: { id: resourceId },
          select: { user_id: true },
        });
        isOwner = patient?.user_id === req.user.id;
      } else if (resourceType === 'doctor' && req.user.role === UserRole.DOCTOR) {
        const doctor = await prisma.doctor.findUnique({
          where: { id: resourceId },
          select: { user_id: true },
        });
        isOwner = doctor?.user_id === req.user.id;
      } else if (resourceType === 'nurse' && req.user.role === UserRole.NURSE) {
        const nurse = await prisma.nurse.findUnique({
          where: { id: resourceId },
          select: { user_id: true },
        });
        isOwner = nurse?.user_id === req.user.id;
      } else {
        // ADMIN can access any resource
        if (req.user.role === UserRole.ADMIN) {
          isOwner = true;
        }
      }

      if (!isOwner) {
        await logAccess(
          req.user.id,
          AUDIT_ACTIONS.UNAUTHORIZED_ACCESS_ATTEMPT,
          `${resourceType}:${resourceId}`,
          req.ip || 'unknown',
        );

        res.status(403).json({
          error: 'Forbidden: You do not have access to this resource',
        });
        return;
      }

      next();
    } catch (error) {
      console.error('Resource owner check error:', error);
      res.status(500).json({ error: 'Authorization check failed' });
    }
  };
}

// ── Doctor-Patient Relationship Check (IDOR Prevention) ─
export async function isDoctorOfPatient(doctorId: string, patientId: string): Promise<boolean> {
  try {
    const triage = await prisma.triage.findFirst({
      where: {
        doctor_id: doctorId,
        patient_id: patientId,
      },
      select: { id: true },
    });

    return !!triage;
  } catch (error) {
    console.error('Error checking doctor-patient relationship:', error);
    return false;
  }
}

// ── Nurse Authorization Middleware ─────────────────
export function requireNurse() {
  return requireRole(UserRole.NURSE);
}

// ── Doctor Authorization Middleware ────────────────
export function requireDoctor() {
  return requireRole(UserRole.DOCTOR);
}

// ── Patient Authorization Middleware ───────────────
export function requirePatient() {
  return requireRole(UserRole.PATIENT);
}

// ── Admin Authorization Middleware ────────────────
export function requireAdmin() {
  return requireRole(UserRole.ADMIN);
}

// ── Export enum for convenience ────────────────────
export { UserRole } from '../types';
