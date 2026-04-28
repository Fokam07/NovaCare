import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireAdmin } from '../middleware/rbac';
import * as userService from '../services/users';
import { getUserAccessHistory, getAllAccessLogs, getSuspiciousActivity, logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { UserRole } from '../types';
import logger from '../utils/logger';
import { prisma } from '../db/prisma';

const router = Router();

router.use(authMiddleware, requireAdmin(), ipCaptureMiddleware);

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Opérations d'administration (gestion utilisateurs et logs d'accès)
 */

/**
 * @swagger
 * /admin/users:
 *   post:
 *     summary: Créer un nouvel utilisateur (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom, prenom, email, password, role]
 *             properties:
 *               nom: { type: string }
 *               prenom: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               role: { type: string, enum: [ADMIN, DOCTOR, NURSE, PATIENT] }
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 */
router.post('/users', async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, password, role, specialite, numero_ordre, service, sexe, date_naissance, telephone, adresse } = req.body;

    if (!nom || !prenom || !email || !password || !role) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }
    
    // For DOCTOR and NURSE, specialite is required
    if ((role === 'DOCTOR' || role === 'NURSE') && !specialite) {
      res.status(400).json({ error: 'Specialite is required for DOCTOR and NURSE' });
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

    // Create role-specific profiles
    if (role === 'DOCTOR' && specialite) {
      const specialty = await prisma.specialty.findUnique({
        where: { name: specialite }
      });
      
      if (!specialty) {
        res.status(400).json({ error: `Specialty "${specialite}" not found` });
        return;
      }

      await prisma.doctor.create({
        data: {
          user_id: user.id,
          speciality_id: specialty.id,
          numero_ordre: numero_ordre || undefined,
        },
      });
      logger.info(`Doctor profile created for ${user.email}`);
    }

    if (role === 'NURSE' && service && specialite) {
      const specialty = await prisma.specialty.findUnique({
        where: { name: specialite }
      });
      
      if (!specialty) {
        res.status(400).json({ error: `Specialty "${specialite}" not found` });
        return;
      }

      await prisma.nurse.create({
        data: {
          user_id: user.id,
          speciality_id: specialty.id,
          service: service,
        },
      });
      logger.info(`Nurse profile created for ${user.email}`);
    }

    if (role === 'PATIENT' && sexe && date_naissance) {
      await prisma.patient.create({
        data: {
          user_id: user.id,
          sexe: sexe,
          date_naissance: date_naissance,
          telephone: telephone || 'N/A',
          adresse: adresse || 'N/A',
        },
      });
      logger.info(`Patient profile created for ${user.email}`);
    }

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

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Récupérer la liste de tous les utilisateurs
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs récupérée
 */
router.get('/users', async (_req: Request, res: Response) => {
  try {
    const users = await userService.getAllUsers();
    console.log('📋 [GET /admin/users] Returning users:', users?.length || 0, 'users');
    res.json(users);
  } catch (error) {
    console.error('❌ [GET /admin/users] Error:', error);
    logger.error('Get users error', { error });
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     summary: Récupérer un utilisateur par son ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Utilisateur trouvé
 *       404:
 *         description: Utilisateur non trouvé
 */
router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const user = await userService.getUserById(req.params.id as string);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(user);
  } catch (error) {
    logger.error('Get user error', { error });
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

/**
 * @swagger
 * /admin/users/{id}:
 *   put:
 *     summary: Mettre à jour un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom: { type: string }
 *               prenom: { type: string }
 *               email: { type: string }
 *               role: { type: string }
 *     responses:
 *       200:
 *         description: Utilisateur mis à jour
 */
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

    res.json(user);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'Email already in use' });
      return;
    }
    logger.error('Update user error', { error });
    res.status(500).json({ error: 'Failed to update user' });
  }
});

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Supprimer un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Utilisateur supprimé
 */
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    await userService.deleteUser(req.params.id as string, req.ipAddress ?? 'unknown');
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error('Delete user error', { error });
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

/**
 * @swagger
 * /admin/users/{id}/reset-password:
 *   put:
 *     summary: Réinitialiser le mot de passe d'un utilisateur (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newPassword]
 *             properties:
 *               newPassword: { type: string, minLength: 8 }
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé avec succès
 *       400:
 *         description: Mot de passe invalide
 *       404:
 *         description: Utilisateur non trouvé
 */
router.put('/users/:id/reset-password', async (req: Request, res: Response) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      res.status(400).json({ error: 'New password is required' });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long' });
      return;
    }

    await userService.resetUserPassword(req.params.id as string, newPassword, req.ipAddress ?? 'unknown');

    res.json({ message: 'Password reset successfully' });
  } catch (error: any) {
    if (error.message === 'User not found') {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    logger.error('Reset password error', { error });
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

/**
 * @swagger
 * /admin/users/role/{role}:
 *   get:
 *     summary: Récupérer les utilisateurs par rôle
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Liste des utilisateurs filtrée par rôle récupérée
 */
router.get('/users/role/:role', async (req: Request, res: Response) => {
  try {
    const users = await userService.getUsersByRole(req.params.role as UserRole);
    res.json(users);
  } catch (error) {
    logger.error('Get users by role error', { error });
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * @swagger
 * /admin/access-logs:
 *   get:
 *     summary: Récupérer tous les logs d'accès
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Liste des logs d'accès récupérée
 */
router.get('/access-logs', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 1000;
    const logs = await getAllAccessLogs(limit);

    await logAccess(req.user!.id, AUDIT_ACTIONS.ACCESS_LOG_VIEWED, 'access_logs', req.ipAddress ?? 'unknown');

    res.json(logs);
  } catch (error) {
    logger.error('Get access logs error', { error });
    res.status(500).json({ error: 'Failed to fetch access logs' });
  }
});

/**
 * @swagger
 * /admin/access-logs/user/{userId}:
 *   get:
 *     summary: Récupérer l'historique d'accès d'un utilisateur spécifique
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Historique d'accès récupéré
 */
router.get('/access-logs/user/:userId', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const logs = await getUserAccessHistory(req.params.userId as string, limit);
    res.json(logs);
  } catch (error) {
    logger.error('Get user history error', { error });
    res.status(500).json({ error: 'Failed to fetch user history' });
  }
});

/**
 * @swagger
 * /admin/suspicious-activity:
 *   get:
 *     summary: Récupérer les activités suspectes (ex. force brute)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hours
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Liste des activités suspectes récupérée
 */
router.get('/suspicious-activity', async (req: Request, res: Response) => {
  try {
    const hours = parseInt(req.query.hours as string) || 1;
    const suspicious = await getSuspiciousActivity(hours);

    await logAccess(req.user!.id, AUDIT_ACTIONS.SUSPICIOUS_ACTIVITY, 'suspicious_activity', req.ipAddress ?? 'unknown');

    res.json(suspicious);
  } catch (error) {
    logger.error('Get suspicious activity error', { error });
    res.status(500).json({ error: 'Failed to fetch suspicious activity' });
  }
});

export default router;
