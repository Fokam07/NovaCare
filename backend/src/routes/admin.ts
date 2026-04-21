import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireAdmin } from '../middleware/rbac';
import * as userService from '../services/users';
import * as doctorsService from '../services/doctors';
import * as nursesService from '../services/nurses';
import * as patientService from '../services/patients';
import { getUserAccessHistory, getAllAccessLogs, getSuspiciousActivity, AUDIT_ACTIONS } from '../utils/audit';
import { logAccess } from '../utils/audit';
import { UserRole } from '../types';

const router = Router();

// All admin routes require authentication and admin role
router.use(authMiddleware, requireAdmin(), ipCaptureMiddleware);

// ── Create User (Admin) ────────────────────────────
router.post('/users', async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, password, role } = req.body;

    if (!nom || !prenom || !email || !password || !role) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const validRoles = [UserRole.ADMIN, UserRole.DOCTOR, UserRole.NURSE, UserRole.PATIENT];
    if (!validRoles.includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    const user = await userService.createUser(
      email,
      password,
      nom,
      prenom,
      role,
      req.ip || 'unknown'
    );

    if (!user) {
      res.status(500).json({ error: 'Failed to create user' });
      return;
    }

    // If doctor or nurse, create associated profile
    if (role === UserRole.DOCTOR) {
      const { specialite = 'GENERAL_PRACTICE', numero_ordre = '' } = req.body;
      await doctorsService.createDoctor(
        user.id,
        specialite,
        numero_ordre,
        req.ip || 'unknown',
      );
    } else if (role === UserRole.NURSE) {
      const { service = '' } = req.body;
      await nursesService.createNurse(user.id, service, req.ip || 'unknown');
    }

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// ── Get All Users ─────────────────────────────────
router.get('/users', async (_req: Request, res: Response) => {
  try {
    const users = await userService.getAllUsers();

    res.json({
      message: 'Users retrieved',
      data: users,
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ── Get User by ID ────────────────────────────────
router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    const user = await userService.getUserById(userId);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'User retrieved',
      data: user,
    });
  } catch (error) {
    console.error('Get user error:', error);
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

    const updateData: Partial<any> = {};
    if (nom) updateData.nom = nom;
    if (prenom) updateData.prenom = prenom;
    if (email) updateData.email = email;
    if (role) updateData.role = role;

    const userId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    const user = await userService.updateUser(userId, updateData, req.ip || 'unknown');

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// ── Delete User ────────────────────────────────────
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    const success = await userService.deleteUser(userId, req.ip || 'unknown');

    if (!success) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ── Get Users by Role ──────────────────────────────
router.get('/users/role/:role', async (req: Request, res: Response) => {
  try {
    const users = await userService.getUsersByRole(req.params.role as UserRole);

    res.json({
      message: 'Users retrieved',
      data: users,
    });
  } catch (error) {
    console.error('Get users by role error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ── Get System Statistics ──────────────────────────
router.get('/statistics', async (_req: Request, res: Response) => {
  try {
    const userCounts = await userService.countUsersByRole();
    const patientCount = await patientService.getPatientCount();
    const doctorCount = await doctorsService.getDoctorCount();
    const nurseCount = await nursesService.getNurseCount();

    res.json({
      message: 'Statistics retrieved',
      data: {
        users: userCounts,
        totalPatients: patientCount,
        totalDoctors: doctorCount,
        totalNurses: nurseCount,
      },
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// ── Get Access Logs ────────────────────────────────
router.get('/access-logs', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 1000;
    const logs = await getAllAccessLogs(limit);

    await logAccess(req.user!.id, AUDIT_ACTIONS.ACCESS_LOG_VIEWED, 'access_logs', req.ip || 'unknown');

    res.json({
      message: 'Access logs retrieved',
      data: logs,
    });
  } catch (error) {
    console.error('Get access logs error:', error);
    res.status(500).json({ error: 'Failed to fetch access logs' });
  }
});

// ── Get User Access History ────────────────────────
router.get('/access-logs/user/:userId', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const userId = typeof req.params.userId === 'string' ? req.params.userId : req.params.userId?.[0] || '';
    const logs = await getUserAccessHistory(userId, limit);

    res.json({
      message: 'User access history retrieved',
      data: logs,
    });
  } catch (error) {
    console.error('Get user history error:', error);
    res.status(500).json({ error: 'Failed to fetch user history' });
  }
});

// ── Get Suspicious Activity ────────────────────────
router.get('/suspicious-activity', async (req: Request, res: Response) => {
  try {
    const hours = parseInt(req.query.hours as string) || 1;
    const suspicious = await getSuspiciousActivity(hours);

    await logAccess(req.user!.id, AUDIT_ACTIONS.SUSPICIOUS_ACTIVITY, 'suspicious_activity', req.ip || 'unknown');

    res.json({
      message: 'Suspicious activity retrieved',
      data: suspicious,
    });
  } catch (error) {
    console.error('Get suspicious activity error:', error);
    res.status(500).json({ error: 'Failed to fetch suspicious activity' });
  }
});

// ── Get Doctor Workload ───────────────────────────
router.get('/doctors/workload', async (_req: Request, res: Response) => {
  try {
    const workload = await doctorsService.getAllDoctorsWorkload();

    res.json({
      message: 'Doctor workload retrieved',
      data: workload,
    });
  } catch (error) {
    console.error('Get doctor workload error:', error);
    res.status(500).json({ error: 'Failed to fetch doctor workload' });
  }
});

// ── Get Nurse Workload ─────────────────────────────
router.get('/nurses/workload', async (_req: Request, res: Response) => {
  try {
    const workload = await nursesService.getAllNursesWorkload();

    res.json({
      message: 'Nurse workload retrieved',
      data: workload,
    });
  } catch (error) {
    console.error('Get nurse workload error:', error);
    res.status(500).json({ error: 'Failed to fetch nurse workload' });
  }
});

// ── System Health Check ────────────────────────────
router.get('/health', async (_req: Request, res: Response) => {
  try {
    res.json({
      message: 'System health check',
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'System health check',
      data: {
        status: 'unhealthy',
        error: String(error),
      },
    });
  }
});

export default router;
