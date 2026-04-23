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

// ── Get All Patients (for doctors, nurses, secretaries, admin) ────
router.get('/', authMiddleware, ipCaptureMiddleware, async (req: Request, res: Response) => {
  try {
    // Check if user is authorized to view all patients
    const allowedRoles = ['ADMIN', 'DOCTOR', 'SECRETARY', 'NURSE'];
    if (!allowedRoles.includes(req.user!.role)) {
      res.status(403).json({ error: 'Forbidden: Only healthcare professionals can view patients' });
      return;
    }

    const patients = await patientService.getAllPatients();

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, 'patients:list', req.ip || 'unknown');

    res.json({
      message: 'Patients list retrieved',
      data: patients,
      total: patients.length,
    });
  } catch (error) {
    logger.error('Get all patients error', { error });
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// All other patient routes require authentication and patient role
router.use(authMiddleware, requirePatient(), ipCaptureMiddleware);

// ── Get My Profile ────────────────────────────────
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

// ── Get My Vital Signs ────────────────────────────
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

// ── Get Vital Signs Statistics ─────────────────────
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

// ── Get My Consultations ───────────────────────────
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

// ── Get Consultation Details ───────────────────────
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

// ── Get My Prescriptions ───────────────────────────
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

// ── Get My Triages ────────────────────────────────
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

// ── Get All My Medical Data ────────────────────────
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
