import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requirePatient } from '../middleware/rbac';
import * as patientService from '../services/patients';
import * as vitalSignsService from '../services/vital-signs';
import * as consultationService from '../services/consultations';
import * as triageService from '../services/triage';
import * as userService from '../services/users';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { hashPassword, comparePassword } from '../utils/password';
import logger from '../utils/logger';

const router = Router();

// ── Professional Access: Get Patient Medical Data by ID ────
// This endpoint allows authenticated professionals (nurse, doctor, admin) to view patient medical data
router.get('/:patientId/medical-data', authMiddleware, ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';
    const patient = await patientService.getPatientWithData(patientId);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    // Log access
    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, `medical_data:${patientId}`, req.ip || 'unknown');

    res.json({
      message: 'Medical data retrieved',
      data: patient,
    });
  } catch (error) {
    logger.error('Get patient medical data error', { error });
    res.status(500).json({ error: 'Failed to fetch medical data' });
  }
});

// All other patient routes require authentication and patient role
router.use(authMiddleware, requirePatient(), ipCaptureMiddleware);

/**
 * @swagger
 * tags:
 *   name: Patients
 *   description: Opérations réservées aux patients
 */

/**
 * @swagger
 * /patients/profile:
 *   get:
 *     summary: Récupérer mon profil patient
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré avec succès
 */
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient profile not found' });
      return;
    }

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, 'patients:profile', req.ip || 'unknown');

    res.json({
      message: 'Patient profile retrieved',
      data: patient,
    });
  } catch (error) {
    logger.error('Get profile error', { error });
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * @swagger
 * /patients/vital-signs:
 *   get:
 *     summary: Récupérer mes signes vitaux
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Signes vitaux récupérés
 */
router.get('/vital-signs', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const vitalSigns = await vitalSignsService.getPatientVitalSigns(patient.id);
    const latest = await vitalSignsService.getLatestVitalSigns(patient.id);

    await logAccess(req.user!.id, AUDIT_ACTIONS.VITAL_SIGNS_VIEWED, `vital_signs:${patient.id}`, req.ip || 'unknown');

    res.json({
      message: 'Vital signs retrieved',
      data: {
        all: vitalSigns,
        latest,
      },
    });
  } catch (error) {
    logger.error('Get vital signs error', { error });
    res.status(500).json({ error: 'Failed to fetch vital signs' });
  }
});

/**
 * @swagger
 * /patients/vital-signs/stats:
 *   get:
 *     summary: Récupérer les statistiques de mes signes vitaux
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques récupérées
 */
router.get('/vital-signs/stats', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const stats = await vitalSignsService.getVitalSignsStats(patient.id);

    res.json({
      message: 'Vital signs statistics retrieved',
      data: stats,
    });
  } catch (error) {
    logger.error('Get vital signs stats error', { error });
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

/**
 * @swagger
 * /patients/consultations:
 *   get:
 *     summary: Récupérer mes consultations
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des consultations récupérée
 */
router.get('/consultations', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const consultations = await consultationService.getPatientConsultations(patient.id);

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, `consultations:${patient.id}`, req.ip || 'unknown');

    res.json({
      message: 'Consultations retrieved',
      data: consultations,
    });
  } catch (error) {
    logger.error('Get consultations error', { error });
    res.status(500).json({ error: 'Failed to fetch consultations' });
  }
});

/**
 * @swagger
 * /patients/consultations/{consultationId}:
 *   get:
 *     summary: Récupérer les détails d'une de mes consultations
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Détails de la consultation récupérés
 *       403:
 *         description: Accès refusé
 */
router.get('/consultations/:consultationId', async (req: Request, res: Response) => {
  try {
    const consultationId = typeof req.params.consultationId === 'string' ? req.params.consultationId : req.params.consultationId?.[0] || '';
    const consultation = await consultationService.getConsultationWithDetails(consultationId);

    if (!consultation) {
      res.status(404).json({ error: 'Consultation not found' });
      return;
    }

    const patient = await patientService.getPatientByUserId(req.user!.id);
    if (!patient || consultation.patient_id !== patient.id) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    res.json({
      message: 'Consultation retrieved',
      data: consultation,
    });
  } catch (error) {
    logger.error('Get consultation error', { error });
    res.status(500).json({ error: 'Failed to fetch consultation' });
  }
});

/**
 * @swagger
 * /patients/prescriptions:
 *   get:
 *     summary: Récupérer mes prescriptions
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des prescriptions récupérée
 */
router.get('/prescriptions', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const prescriptions = await consultationService.getPatientPrescriptions(patient.id);

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, `prescriptions:${patient.id}`, req.ip || 'unknown');

    res.json({
      message: 'Prescriptions retrieved',
      data: prescriptions,
    });
  } catch (error) {
    logger.error('Get prescriptions error', { error });
    res.status(500).json({ error: 'Failed to fetch prescriptions' });
  }
});

/**
 * @swagger
 * /patients/triages:
 *   get:
 *     summary: Récupérer mes triages
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des triages récupérée
 */
router.get('/triages', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const triages = await triageService.getPatientTriages(patient.id);

    res.json({
      message: 'Triages retrieved',
      data: triages,
    });
  } catch (error) {
    logger.error('Get triages error', { error });
    res.status(500).json({ error: 'Failed to fetch triages' });
  }
});

/**
 * @swagger
 * /patients/medical-data:
 *   get:
 *     summary: Récupérer l'intégralité de mon dossier médical
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dossier médical complet récupéré
 */
router.get('/medical-data', async (req: Request, res: Response) => {
  try {
    const patient = await patientService.getPatientByUserId(req.user!.id);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    const data = await patientService.getPatientWithData(patient.id);

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, `medical_data:${patient.id}`, req.ip || 'unknown');

    res.json({
      message: 'Medical data retrieved',
      data,
    });
  } catch (error) {
    logger.error('Get medical data error', { error });
    res.status(500).json({ error: 'Failed to fetch medical data' });
  }
});

// ── Change Password ────────────────────────────────
router.post('/change-password', async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      res.status(400).json({
        error: 'Required fields: oldPassword, newPassword',
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        error: 'Password must be at least 8 characters',
      });
      return;
    }

    // Get current user
    const user = await userService.getUserById(req.user!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Verify old password
    const passwordMatch = await comparePassword(oldPassword, user.password);
    if (!passwordMatch) {
      res.status(401).json({ error: 'Old password is incorrect' });
      return;
    }

    // Hash and save new password
    const hashedPassword = await hashPassword(newPassword);
    await userService.updateUser(user.id, { password: hashedPassword }, req.ip || 'unknown');

    await logAccess(req.user!.id, 'PASSWORD_CHANGED', 'patient', req.ip || 'unknown');

    res.json({
      message: 'Password changed successfully',
    });
  } catch (error) {
    logger.error('Change password error', { error });
    res.status(500).json({ error: 'Failed to change password' });
  }
});

export default router;
