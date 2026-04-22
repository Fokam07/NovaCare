import { Router, Request, Response, CookieOptions } from 'express';
import * as userService from '../services/users';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { saveRefreshToken, revokeRefreshToken } from '../utils/tokenStore';
import { validatePasswordFormat } from '../utils/password';
import { isValidEmail } from '../utils/validation';
import { authMiddleware, refreshMiddleware, ipCaptureMiddleware, REFRESH_TOKEN_TTL } from '../middleware/auth';
import { UserRole } from '../types';
import { config } from '../configs';
import logger from '../utils/logger';

const router = Router();

const refreshCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: config.isProduction,
  sameSite: 'strict',
  maxAge: REFRESH_TOKEN_TTL * 1000,
  path: '/auth/refresh',
});

const issueTokens = async (
  user: { id: string; email: string; role: string },
  res: Response,
) => {
  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role as UserRole,
  });

  const refreshToken = generateRefreshToken(user.id);
  await saveRefreshToken(user.id, refreshToken, REFRESH_TOKEN_TTL);

  res.cookie('refreshToken', refreshToken, refreshCookieOptions());
  return accessToken;
};

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Gestion de l'authentification et des sessions
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Enregistrer un nouveau patient
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom, prenom, email, password]
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 default: PATIENT
 *     responses:
 *       201:
 *         description: Utilisateur enregistré avec succès
 *       400:
 *         description: Champs obligatoires manquants ou format invalide
 *       409:
 *         description: Email déjà utilisé
 */
router.post('/register', ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, password, role } = req.body;

    if (!nom || !prenom || !email || !password) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    const passwordValidation = validatePasswordFormat(password);
    if (!passwordValidation.valid) {
      res.status(400).json({ error: 'Password does not meet requirements', details: passwordValidation.errors });
      return;
    }

    if (role && role !== UserRole.PATIENT) {
      res.status(403).json({ error: 'Cannot register as this role. Contact administrator.' });
      return;
    }

    const user = await userService.createUser(
      email, password, nom, prenom, UserRole.PATIENT,
      req.ipAddress ?? 'unknown',
    );

    const accessToken = await issueTokens(user, res);

    res.status(201).json({
      message: 'User registered successfully',
      accessToken,
      user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role },
    });
  } catch (error: any) {
    if (error.message === 'Email already exists') {
      res.status(409).json({ error: 'Email already in use' });
      return;
    }
    logger.error('Register error', { error });
    res.status(500).json({ error: 'Registration failed' });
  }
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Se connecter au système
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Connexion réussie, retourne le token d'accès
 *       401:
 *         description: Identifiants invalides
 */
router.post('/login', ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await userService.authenticateUser(email, password, req.ipAddress ?? 'unknown');

    const accessToken = await issueTokens(user, res);

    res.json({
      message: 'Login successful',
      accessToken,
      user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role },
    });
  } catch (error: any) {
    if (error.message === 'Invalid credentials') {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    logger.error('Login error', { error });
    res.status(500).json({ error: 'Login failed' });
  }
});

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Rafraîchir le token d'accès
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Nouveau token d'accès généré
 *       401:
 *         description: Token de rafraîchissement invalide ou expiré
 */
router.post('/refresh', refreshMiddleware, async (req: Request, res: Response) => {
  try {
    const user = await userService.getUserById(req.refreshUserId!);

    if (!user) {
      res.clearCookie('refreshToken');
      res.status(401).json({ code: 'USER_NOT_FOUND', error: 'User no longer exists' });
      return;
    }

    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
    });

    res.cookie('refreshToken', req.newRefreshToken!, refreshCookieOptions());
    res.json({ accessToken });
  } catch (error) {
    logger.error('Refresh error', { error });
    res.status(500).json({ error: 'Token refresh failed' });
  }
});

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Se déconnecter
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 */
router.post('/logout', authMiddleware, async (req: Request, res: Response) => {
  try {
    const token: string | undefined = req.cookies?.refreshToken;

    if (token && req.user?.id) {
      await revokeRefreshToken(req.user.id, token);
    }

    res.clearCookie('refreshToken', { path: '/auth/refresh' });
    res.json({ message: 'Logout successful' });
  } catch (error) {
    logger.error('Logout error', { error });
    res.status(500).json({ error: 'Logout failed' });
  }
});

/**
 * @swagger
 * /auth/verify:
 *   post:
 *     summary: Vérifier la validité du token d'accès
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token valide, retourne les informations de l'utilisateur
 */
router.post('/verify', authMiddleware, (req: Request, res: Response) => {
  res.json({ user: req.user });
});

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     summary: Changer le mot de passe
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [oldPassword, newPassword]
 *             properties:
 *               oldPassword: { type: string }
 *               newPassword: { type: string }
 *     responses:
 *       200:
 *         description: Mot de passe changé avec succès
 *       400:
 *         description: Données manquantes ou nouveau mot de passe non conforme
 *       401:
 *         description: Ancien mot de passe incorrect
 */
router.post('/change-password', authMiddleware, ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user?.id;

    if (!userId || !oldPassword || !newPassword) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const passwordValidation = validatePasswordFormat(newPassword);
    if (!passwordValidation.valid) {
      res.status(400).json({ error: 'New password does not meet requirements', details: passwordValidation.errors });
      return;
    }

    await userService.changePassword(userId, oldPassword, newPassword, req.ipAddress ?? 'unknown');

    res.json({ message: 'Password changed successfully' });
  } catch (error: any) {
    if (error.message === 'Invalid old password') {
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }
    logger.error('Change password error', { error });
    res.status(500).json({ error: 'Failed to change password' });
  }
});

export default router;
