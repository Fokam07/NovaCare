import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireAdmin } from '../middleware/rbac';
import * as userService from '../services/users';
import { getUserAccessHistory, getAllAccessLogs, getSuspiciousActivity, logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { UserRole } from '../types';
import logger from '../utils/logger';

const router = Router();

router.use(authMiddleware, requireAdmin(), ipCaptureMiddleware);

// ── Create User ────────────────────────────────────
router.post('/users', async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, password, role } = req.body;

    if (!nom || !prenom || !email || !password || !role) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const validRoles = Object.values(UserRole);
    if (!validRoles.includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    const user = await userService.createUser(
      email, password, nom, prenom, role,
      req.ipAddress ?? 'unknown',
    );

    res.status(201).json({
      message: 'User created successfully',
      user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role },
    });
  } catch (error: any) {
    if (error.message === 'Email already exists') {
      res.status(409).json({ error: 'Email already in use' });
      return;
    }
    logger.error('Create user error', { error });
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// ── Get All Users ─────────────────────────────────
router.get('/users', async (_req: Request, res: Response) => {
  try {
    const users = await userService.getAllUsers();
    res.json({ data: users });
  } catch (error) {
    logger.error('Get users error', { error });
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ── Get User by ID ────────────────────────────────
router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const user = await userService.getUserById(req.params.id as string);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ data: user });
  } catch (error) {
    logger.error('Get user error', { error });
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// ── Update User ────────────────────────────────────
router.put('/users/:id', async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, role } = req.body;

    if (!nom && !prenom && !email && !role) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    const updateData: Record<string, string> = {};
    if (nom) updateData.nom = nom;
    if (prenom) updateData.prenom = prenom;
    if (email) updateData.email = email;
    if (role) updateData.role = role;

    const user = await userService.updateUser(req.params.id as string, updateData, req.ipAddress ?? 'unknown');

    res.json({ data: user });
  } catch (error) {
    logger.error('Update user error', { error });
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// ── Delete User ────────────────────────────────────
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    await userService.deleteUser(req.params.id as string, req.ipAddress ?? 'unknown');
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error('Delete user error', { error });
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ── Get Users by Role ──────────────────────────────
router.get('/users/role/:role', async (req: Request, res: Response) => {
  try {
    const users = await userService.getUsersByRole(req.params.role as UserRole);
    res.json({ data: users });
  } catch (error) {
    logger.error('Get users by role error', { error });
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ── Get Access Logs ────────────────────────────────
router.get('/access-logs', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 1000;
    const logs = await getAllAccessLogs(limit);

    await logAccess(req.user!.id, AUDIT_ACTIONS.ACCESS_LOG_VIEWED, 'access_logs', req.ipAddress ?? 'unknown');

    res.json({ data: logs });
  } catch (error) {
    logger.error('Get access logs error', { error });
    res.status(500).json({ error: 'Failed to fetch access logs' });
  }
});

// ── Get User Access History ────────────────────────
router.get('/access-logs/user/:userId', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const logs = await getUserAccessHistory(req.params.userId as string, limit);
    res.json({ data: logs });
  } catch (error) {
    logger.error('Get user history error', { error });
    res.status(500).json({ error: 'Failed to fetch user history' });
  }
});

// ── Get Suspicious Activity ────────────────────────
router.get('/suspicious-activity', async (req: Request, res: Response) => {
  try {
    const hours = parseInt(req.query.hours as string) || 1;
    const suspicious = await getSuspiciousActivity(hours);

    await logAccess(req.user!.id, AUDIT_ACTIONS.SUSPICIOUS_ACTIVITY, 'suspicious_activity', req.ipAddress ?? 'unknown');

    res.json({ data: suspicious });
  } catch (error) {
    logger.error('Get suspicious activity error', { error });
    res.status(500).json({ error: 'Failed to fetch suspicious activity' });
  }
});

export default router;
