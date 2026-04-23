import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireDoctor, requireRole } from '../middleware/rbac';
import { UserRole } from '../types';
import * as doctorsService from '../services/doctors';
import * as triageService from '../services/triage';
import * as consultationService from '../services/consultations';
import * as vitalSignsService from '../services/vital-signs';
import { CreateConsultationDTO } from '../types';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';
import { prisma } from '../db/prisma';

const router = Router();

// ── GET /available - Médecins disponibles (Infirmières + Médecins) ────────
router.get('/available', authMiddleware, requireRole(UserRole.NURSE, UserRole.DOCTOR, UserRole.ADMIN), async (req: Request, res: Response) => {
  try {
    const { speciality } = req.query;

    const availableDoctors = await consultationService.getAvailableDoctors(
      speciality as string | undefined,
    );

    await logAccess(
      req.user?.id,
      'VIEW_AVAILABLE_DOCTORS',
      'DOCTOR',
      req.ip || 'unknown',
    );

    res.json({
      message: 'Médecins disponibles récupérés',
      count: availableDoctors.length,
      data: availableDoctors,
    });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des médecins disponibles:', error);
    res.status(500).json({ error: error.message });
  }
});

// All doctor routes require authentication and doctor role
router.use(authMiddleware, requireDoctor(), ipCaptureMiddleware);

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Opérations réservées aux médecins
 */

/**
 * @swagger
 * /doctors/profile:
 *   get:
 *     summary: Récupérer le profil du médecin connecté
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré avec succès
 */
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);

    if (!doctorData) {
      res.status(404).json({ error: 'Doctor profile not found' });
      return;
    }

    const details = await doctorsService.getDoctorWithDetails(doctorData.id);

    res.json({
      message: 'Doctor profile retrieved',
      data: details,
    });
  } catch (error) {
    logger.error('Get doctor profile error', { error });
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * @swagger
 * /doctors/workload:
 *   get:
 *     summary: Récupérer la charge de travail du médecin
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Charge de travail récupérée
 */
router.get('/workload', async (req: Request, res: Response) => {
  try {
    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);

    if (!doctorData) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    const consultationCount = await consultationService.getDoctorConsultationCount(doctorData.id);
    const triages = await triageService.getDoctorTriages(doctorData.id);

    res.json({
      message: 'Workload retrieved',
      data: {
        totalConsultations: consultationCount,
        assignedTriages: triages,
      },
    });
  } catch (error) {
    logger.error('Get workload error', { error });
    res.status(500).json({ error: 'Failed to fetch workload' });
  }
});

/**
 * @swagger
 * /doctors/triages:
 *   get:
 *     summary: Récupérer les triages assignés au médecin
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des triages récupérée
 */
router.get('/triages', async (req: Request, res: Response) => {
  try {
    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);

    if (!doctorData) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    const triages = await triageService.getDoctorTriages(doctorData.id);
    console.log('📋 [GET /doctors/triages] Returning triages:', triages?.length || 0, 'triages');
    res.json(triages);
  } catch (error) {
    logger.error('Get triages error', { error });
    res.status(500).json({ error: 'Failed to fetch triages' });
  }
});

/**
 * @swagger
 * /doctors/triages/{triageId}:
 *   get:
 *     summary: Récupérer les détails d'un triage
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: triageId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Détails du triage récupérés
 *       404:
 *         description: Triage non trouvé
 */
router.get('/triages/:triageId', async (req: Request, res: Response) => {
  try {
    const triageId = typeof req.params.triageId === 'string' ? req.params.triageId : req.params.triageId?.[0] || '';
    const triage = await triageService.getTriageById(triageId);

    if (!triage) {
      res.status(404).json({ error: 'Triage not found' });
      return;
    }

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, `triage:${req.params.triageId}`, req.ip || 'unknown');

    res.json({
      message: 'Triage retrieved',
      data: triage,
    });
  } catch (error) {
    logger.error('Get triage error', { error });
    res.status(500).json({ error: 'Failed to fetch triage' });
  }
});

/**
 * @swagger
 * /doctors/patients/{patientId}/vital-signs:
 *   get:
 *     summary: Récupérer les signes vitaux d'un patient
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Signes vitaux récupérés
 */
router.get('/patients/:patientId/vital-signs', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';
    
    // Verify patient is assigned to this doctor
    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);
    if (!doctorData) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient || patient.assigned_doctor_id !== doctorData.id) {
      res.status(403).json({ error: 'Patient not assigned to you' });
      return;
    }

    const vitalSigns = await vitalSignsService.getPatientVitalSigns(patientId);
    const latest = await vitalSignsService.getLatestVitalSigns(patientId);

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
 * /doctors/consultations:
 *   post:
 *     summary: Créer une nouvelle consultation
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patient_id, triage_id, diagnostic]
 *             properties:
 *               patient_id: { type: string }
 *               triage_id: { type: string }
 *               motif: { type: string }
 *               diagnostic: { type: string }
 *               prescription: { type: string }
 *     responses:
 *       201:
 *         description: Consultation créée avec succès
 */
router.post('/consultations', async (req: Request, res: Response) => {
  try {
    const { patient_id, triage_id, motif, diagnostic, prescription } = req.body;

    if (!patient_id || !triage_id || !diagnostic) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);
    if (!doctorData) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    // Verify patient is assigned to this doctor
    const patient = await prisma.patient.findUnique({
      where: { id: patient_id },
    });

    if (!patient || patient.assigned_doctor_id !== doctorData.id) {
      res.status(403).json({ error: 'Patient not assigned to you' });
      return;
    }

    const consultation = await consultationService.createConsultation(
      patient_id,
      doctorData.id,
      triage_id,
      motif,
      diagnostic,
      prescription || null,
      req.ip || 'unknown',
    );

    if (!consultation) {
      res.status(500).json({ error: 'Failed to create consultation' });
      return;
    }

    res.status(201).json({
      message: 'Consultation created successfully',
      data: consultation,
    });
  } catch (error) {
    logger.error('Create consultation error', { error });
    res.status(500).json({ error: 'Failed to create consultation' });
  }
});

/**
 * @swagger
 * /doctors/consultations:
 *   get:
 *     summary: Récupérer l'historique des consultations du médecin
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des consultations récupérée
 */
router.get('/consultations', async (req: Request, res: Response) => {
  try {
    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);

    if (!doctorData) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    const consultations = await consultationService.getDoctorConsultations(doctorData.id);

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
 * /doctors/consultations/{consultationId}:
 *   get:
 *     summary: Récupérer les détails d'une consultation
 *     tags: [Doctors]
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
 *       404:
 *         description: Consultation non trouvée
 */
router.get('/consultations/:consultationId', async (req: Request, res: Response) => {
  try {
    const consultationId = typeof req.params.consultationId === 'string' ? req.params.consultationId : req.params.consultationId?.[0] || '';
    const consultation = await consultationService.getConsultationWithDetails(consultationId);

    if (!consultation) {
      res.status(404).json({ error: 'Consultation not found' });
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
 * /doctors/consultations/{consultationId}:
 *   put:
 *     summary: Mettre à jour une consultation
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               motif: { type: string }
 *               diagnostic: { type: string }
 *               prescription: { type: string }
 *     responses:
 *       200:
 *         description: Consultation mise à jour
 */
router.put('/consultations/:consultationId', async (req: Request, res: Response) => {
  try {
    const { motif, diagnostic, prescription } = req.body;

    if (!motif && !diagnostic && !prescription) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    const updateData: Partial<CreateConsultationDTO> = {};
    if (motif) updateData.motif = motif;
    if (diagnostic) updateData.diagnostic = diagnostic;
    if (prescription) updateData.prescription = prescription;

    const consultationId = typeof req.params.consultationId === 'string' ? req.params.consultationId : req.params.consultationId?.[0] || '';
    const consultation = await consultationService.updateConsultation(
      consultationId,
      updateData,
      req.ip || 'unknown',
    );

    if (!consultation) {
      res.status(404).json({ error: 'Consultation not found' });
      return;
    }

    res.json({
      message: 'Consultation updated successfully',
      data: consultation,
    });
  } catch (error) {
    logger.error('Update consultation error', { error });
    res.status(500).json({ error: 'Failed to update consultation' });
  }
});

/**
 * @swagger
 * /doctors/consultations/{consultationId}/prescriptions:
 *   post:
 *     summary: Ajouter une prescription à une consultation
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [medicament, dosage, duree]
 *             properties:
 *               medicament: { type: string }
 *               dosage: { type: string }
 *               duree: { type: string }
 *     responses:
 *       201:
 *         description: Prescription ajoutée
 */
router.post('/consultations/:consultationId/prescriptions', async (req: Request, res: Response) => {
  try {
    const { medicament, dosage, duree } = req.body;

    if (!medicament || !dosage || !duree) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const consultationId = typeof req.params.consultationId === 'string' ? req.params.consultationId : req.params.consultationId?.[0] || '';
    const prescription = await consultationService.createPrescription(
      consultationId,
      medicament,
      dosage,
      duree,
      req.ip || 'unknown',
    );

    if (!prescription) {
      res.status(500).json({ error: 'Failed to create prescription' });
      return;
    }

    res.status(201).json({
      message: 'Prescription added successfully',
      data: prescription,
    });
  } catch (error) {
    logger.error('Add prescription error', { error });
    res.status(500).json({ error: 'Failed to add prescription' });
  }
});

// ========== NOUVELLES FONCTIONNALITÉS HOSPITALISATION ==========

/**
 * GET /doctors/my-patients
 * Récupère les patients assignés au médecin
 */
router.get('/my-patients', async (req: Request, res: Response) => {
  try {
    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);
    if (!doctorData) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    const patients = await prisma.patient.findMany({
      where: { assigned_doctor_id: doctorData.id },
      include: {
        user: {
          select: { nom: true, prenom: true, email: true },
        },
      },
    });

    res.json({
      message: 'Patients assignés',
      count: patients.length,
      patients: patients.map((p) => ({
        id: p.id,
        nom: p.user?.nom,
        prenom: p.user?.prenom,
        email: p.user?.email,
        sexe: p.sexe,
        is_hospitalized: p.is_hospitalized,
      })),
    });
  } catch (error) {
    logger.error('Get my patients error', { error });
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

/**
 * POST /doctors/patients/:patientId/hospitalize
 * Hospitalise un patient
 * Body: { is_hospitalized: boolean }
 */
router.post('/patients/:patientId/hospitalize', async (req: Request, res: Response) => {
  try {
    const { patientId } = req.params;
    const { is_hospitalized } = req.body;

    if (typeof is_hospitalized !== 'boolean') {
      res.status(400).json({ error: 'is_hospitalized must be boolean' });
      return;
    }

    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);
    const patient = await prisma.patient.findUnique({
      where: { id: patientId as string },
    });

    if (!patient || patient.assigned_doctor_id !== doctorData?.id) {
      res.status(403).json({ error: 'Patient not assigned to you' });
      return;
    }

    const updated = await prisma.patient.update({
      where: { id: patientId as string },
      data: { is_hospitalized },
    });

    res.json({
      message: `Patient ${is_hospitalized ? 'hospitalisé' : 'libéré'}`,
      patient_id: patientId,
      is_hospitalized: updated.is_hospitalized,
    });
  } catch (error) {
    logger.error('Hospitalize patient error', { error });
    res.status(500).json({ error: 'Failed to update hospitalization' });
  }
});

/**
 * POST /doctors/patients/:patientId/assign-nurses
 * Assigne des infirmiers à un patient
 * Body: { nurse_ids: string[] }
 */
router.post('/patients/:patientId/assign-nurses', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';
    const { nurse_ids } = req.body;

    if (!patientId) {
      res.status(400).json({ error: 'Invalid patient ID' });
      return;
    }

    if (!nurse_ids || !Array.isArray(nurse_ids) || nurse_ids.length === 0) {
      res.status(400).json({ error: 'nurse_ids array is required' });
      return;
    }

    const doctorData = await doctorsService.getDoctorByUserId(req.user!.id);
    const patient = await prisma.patient.findUnique({
      where: { id: patientId as string },
    });

    if (!patient || patient.assigned_doctor_id !== doctorData?.id) {
      res.status(403).json({ error: 'Patient not assigned to you' });
      return;
    }

    // Vérifier les infirmiers
    const nurses = await prisma.nurse.findMany({
      where: { id: { in: nurse_ids } },
    });

    if (nurses.length !== nurse_ids.length) {
      res.status(404).json({ error: 'One or more nurses not found' });
      return;
    }

    // Supprimer les assignations existantes
    await prisma.patientNurse.deleteMany({
      where: { patient_id: patientId as string },
    });

    // Créer nouvelles assignations
    for (const nurse_id of nurse_ids) {
      await prisma.patientNurse.create({
        data: {
          patient_id: patientId as string,
          nurse_id,
        },
      });
    }

    res.status(201).json({
      message: `${nurse_ids.length} infirmier(s) assigné(s)`,
      patient_id: patientId,
      nurses_assigned: nurse_ids,
    });
  } catch (error) {
    logger.error('Assign nurses error', { error });
    res.status(500).json({ error: 'Failed to assign nurses' });
  }
});

export default router;
