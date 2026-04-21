import { Router, Request, Response } from 'express';
import * as userService from '../services/users';
import { generateToken } from '../utils/jwt';
import { validatePasswordFormat } from '../utils/password';
import { isValidEmail } from '../utils/validation';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { UserRole } from '../types';

const router = Router();

// ── Register (Create new user) ─────────────────────
router.post('/register', ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, password, role } = req.body;

    // Validate input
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
      res.status(400).json({
        error: 'Password does not meet requirements',
        details: passwordValidation.errors,
      });
      return;
    }

    // Only allow PATIENT registration for public
    // DOCTOR, NURSE, ADMIN must be created by ADMIN
    if (role && role !== UserRole.PATIENT) {
      res.status(403).json({ error: 'Cannot register as this role. Contact administrator.' });
      return;
    }

    const user = await userService.createUser(
      email,
      password,
      nom,
      prenom,
      UserRole.PATIENT,
      req.ip || 'unknown',
    );

    if (!user) {
      res.status(500).json({ error: 'Failed to create user' });
      return;
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role as any,
    });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// ── Login ──────────────────────────────────────────
router.post('/login', ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await userService.authenticateUser(email, password, req.ip || 'unknown');

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role as any,
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ── Verify Token (Check if token is valid) ────────
router.post('/verify', authMiddleware, (req: Request, res: Response) => {
  try {
    res.json({
      message: 'Token is valid',
      user: req.user,
    });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

// ── Change Password ────────────────────────────────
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
      res.status(400).json({
        error: 'New password does not meet requirements',
        details: passwordValidation.errors,
      });
      return;
    }

    const success = await userService.changePassword(
      userId,
      oldPassword,
      newPassword,
      req.ip || 'unknown',
    );

    if (!success) {
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// ── Logout (client-side, just for consistency) ────
router.post('/logout', authMiddleware, (_req: Request, res: Response) => {
  // Logout is typically handled client-side by removing the token
  // This endpoint can be used for logging purposes
  res.json({ message: 'Logout successful' });
});

export default router;
