import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireNurse } from '../middleware/rbac';
import * as patientService from '../services/patients';
import * as vitalSignsService from '../services/vital-signs';
import * as nursesService from '../services/nurses';
import { CreatePatientDTO } from '../types';
import { isValidDate, isValidPhoneNumber, isValidTemperature, isValidTension } from '../utils/validation';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';
import { prisma } from '../db/prisma';

const router = Router();

// All nurse routes require authentication and nurse role
router.use(authMiddleware, requireNurse(), ipCaptureMiddleware);

/**
 * @swagger
 * tags:
 *   name: Nurses
 *   description: Opérations réservées aux infirmiers
 */

/**
 * @swagger
 * /nurses/profile:
 *   get:
 *     summary: Récupérer le profil de l'infirmier connecté
 *     tags: [Nurses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré avec succès
 *       404:
 *         description: Profil non trouvé
 */
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const nurseData = await nursesService.getNurseByUserId(req.user!.id);

    if (!nurseData) {
      res.status(404).json({ error: 'Nurse profile not found' });
      return;
    }

    const details = await nursesService.getNurseWithDetails(nurseData.id);

    res.json({
      message: 'Nurse profile retrieved',
      data: details,
    });
  } catch (error) {
    logger.error('Get nurse profile error', { error });
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * @swagger
 * /nurses/workload:
 *   get:
 *     summary: Récupérer la charge de travail de l'infirmier
 *     tags: [Nurses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Charge de travail récupérée
 */
router.get('/workload', async (req: Request, res: Response) => {
  try {
    const nurseData = await nursesService.getNurseByUserId(req.user!.id);

    if (!nurseData) {
      res.status(404).json({ error: 'Nurse not found' });
      return;
    }

    const activities = await nursesService.getNurseActivities(nurseData.id);

    res.json({
      message: 'Workload retrieved',
      data: activities,
    });
  } catch (error) {
    logger.error('Get workload error', { error });
    res.status(500).json({ error: 'Failed to fetch workload' });
  }
});

/**
 * @swagger
 * /nurses/patients:
 *   post:
 *     summary: Créer un nouveau patient (par un infirmier)
 *     tags: [Nurses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sexe, date_naissance, telephone, adresse]
 *             properties:
 *               sexe: { type: string, enum: [M, F] }
 *               date_naissance: { type: string, format: date }
 *               telephone: { type: string }
 *               adresse: { type: string }
 *     responses:
 *       201:
 *         description: Patient créé avec succès
 */
router.post('/patients', async (req: Request, res: Response) => {
  try {
    const { sexe, date_naissance, telephone, adresse } = req.body;

    if (!sexe || !date_naissance || !telephone || !adresse) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    if (!isValidDate(date_naissance)) {
      res.status(400).json({ error: 'Invalid date format' });
      return;
    }

    if (!isValidPhoneNumber(telephone)) {
      res.status(400).json({ error: 'Invalid phone number' });
      return;
    }

    const patient = await patientService.createPatient(
      { sexe, date_naissance, telephone, adresse },
      undefined,
      req.ip || 'unknown',
    );

    if (!patient) {
      res.status(500).json({ error: 'Failed to create patient' });
      return;
    }

    console.log('✅ [POST /nurses/patients] Patient created:', patient?.id);
    res.status(201).json(patient);
  } catch (error) {
    logger.error('Create patient error', { error });
    res.status(500).json({ error: 'Failed to create patient' });
  }
});

// ── Get All Patients (assigned to this nurse) ───────────────────────────────
router.get('/patients', async (req: Request, res: Response) => {
  try {
    // Get the nurse's ID
    const nurseData = await nursesService.getNurseByUserId(req.user!.id);
    if (!nurseData) {
      res.status(404).json({ error: 'Nurse not found' });
      return;
    }

    // Get all patients assigned to this nurse
    const assignments = await prisma.patientNurse.findMany({
      where: { nurse_id: nurseData.id },
      include: {
        patient: {
          include: {
            user: {
              select: { nom: true, prenom: true, email: true },
            },
          },
        },
      },
    });

    const patients = assignments.map((a) => ({
      id: a.patient.id,
      nom: a.patient.user?.nom,
      prenom: a.patient.user?.prenom,
      email: a.patient.user?.email,
      sexe: a.patient.sexe,
      date_naissance: a.patient.date_naissance,
      telephone: a.patient.telephone,
      adresse: a.patient.adresse,
      is_hospitalized: a.patient.is_hospitalized,
      assigned_at: a.assigned_at,
    }));

    console.log('📋 [GET /nurses/patients] Returning assigned patients:', patients.length);
    res.json(patients);
  } catch (error) {
    console.error('❌ [GET /nurses/patients] Error:', error);
    logger.error('Get patients error', { error });
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// ── Get Patient by ID (if assigned to this nurse) ──────────────────────────────
router.get('/patients/:id', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    
    // Get the nurse's ID
    const nurseData = await nursesService.getNurseByUserId(req.user!.id);
    if (!nurseData) {
      res.status(404).json({ error: 'Nurse not found' });
      return;
    }

    // Verify this patient is assigned to this nurse
    const assignment = await prisma.patientNurse.findFirst({
      where: {
        patient_id: patientId as string,
        nurse_id: nurseData.id,
      },
    });

    if (!assignment) {
      res.status(403).json({ error: 'Patient not assigned to you' });
      return;
    }

    const patient = await patientService.getPatientById(patientId);

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    await logAccess(req.user!.id, AUDIT_ACTIONS.PATIENT_VIEWED, `patients:${req.params.id}`, req.ip || 'unknown');

    res.json({
      message: 'Patient retrieved',
      data: patient,
    });
  } catch (error) {
    logger.error('Get patient error', { error });
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
});

/**
 * @swagger
 * /nurses/patients/{id}:
 *   put:
 *     summary: Mettre à jour un patient
 *     tags: [Nurses]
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
 *               sexe: { type: string }
 *               date_naissance: { type: string }
 *               telephone: { type: string }
 *               adresse: { type: string }
 *     responses:
 *       200:
 *         description: Patient mis à jour
 */
router.put('/patients/:id', async (req: Request, res: Response) => {
  try {
    const { sexe, date_naissance, telephone, adresse } = req.body;

    if (!sexe && !date_naissance && !telephone && !adresse) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    const updateData: Partial<CreatePatientDTO> = {};
    if (sexe) updateData.sexe = sexe;
    if (date_naissance) updateData.date_naissance = date_naissance;
    if (telephone) updateData.telephone = telephone;
    if (adresse) updateData.adresse = adresse;

    const patientId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
    const patient = await patientService.updatePatient(
      patientId,
      updateData,
      req.ip || 'unknown',
    );

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    res.json({
      message: 'Patient updated successfully',
      data: patient,
    });
  } catch (error) {
    logger.error('Update patient error', { error });
    res.status(500).json({ error: 'Failed to update patient' });
  }
});

/**
 * @swagger
 * /nurses/vital-signs:
 *   post:
 *     summary: Enregistrer les signes vitaux d'un patient
 *     tags: [Nurses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patient_id, poids, taille, temperature, tension]
 *             properties:
 *               patient_id: { type: string }
 *               poids: { type: number }
 *               taille: { type: number }
 *               temperature: { type: number }
 *               tension: { type: string }
 *     responses:
 *       201:
 *         description: Signes vitaux enregistrés
 */
router.post('/vital-signs', async (req: Request, res: Response) => {
  try {
    const { patient_id, poids, taille, temperature, tension } = req.body;

    if (!patient_id || temperature === undefined || !tension) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // poids and taille are optional with default values
    const poids_val = poids !== undefined ? poids : 0;
    const taille_val = taille !== undefined ? taille : 0;

    if (!isValidTemperature(temperature)) {
      res.status(400).json({ error: 'Invalid temperature value' });
      return;
    }

    if (!isValidTension(tension)) {
      res.status(400).json({ error: 'Invalid blood pressure format (use XX/XX)' });
      return;
    }

    const nurseData = await nursesService.getNurseByUserId(req.user!.id);
    if (!nurseData) {
      res.status(404).json({ error: 'Nurse not found' });
      return;
    }

    const vitalSigns = await vitalSignsService.createVitalSigns(
      { patient_id, poids: poids_val, taille: taille_val, temperature, tension },
      patient_id,
      nurseData.id,
      req.ip || 'unknown',
    );

    if (!vitalSigns) {
      res.status(500).json({ error: 'Failed to create vital signs' });
      return;
    }

    res.status(201).json({
      message: 'Vital signs recorded successfully',
      data: vitalSigns,
    });
  } catch (error) {
    logger.error('Create vital signs error', { error });
    res.status(500).json({ error: 'Failed to record vital signs' });
  }
});

/**
 * @swagger
 * /nurses/vital-signs/patient/{patientId}:
 *   get:
 *     summary: Récupérer les signes vitaux d'un patient
 *     tags: [Nurses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Liste des signes vitaux récupérée
 */
router.get('/vital-signs/patient/:patientId', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';
    const vitalSigns = await vitalSignsService.getPatientVitalSigns(patientId);

    res.json({
      message: 'Vital signs retrieved',
      data: vitalSigns,
    });
  } catch (error) {
    logger.error('Get vital signs error', { error });
    res.status(500).json({ error: 'Failed to fetch vital signs' });
  }
});

// ── List All Vital Signs (for nurse's patients) ────
router.get('/vital-signs', async (req: Request, res: Response) => {
  try {
    const { patientId } = req.query;

    if (!patientId) {
      res.status(400).json({
        error: 'Query parameter required: patientId',
      });
      return;
    }

    const vitalSigns = await vitalSignsService.getPatientVitalSigns(patientId as string);

    res.json({
      message: 'Vital signs retrieved',
      data: vitalSigns,
    });
  } catch (error) {
    logger.error('Get vital signs error', { error });
    res.status(500).json({ error: 'Failed to fetch vital signs' });
  }
});

// ── Infirmiers: Suivi uniquement (Pas de triage) ────────────────────────────

export default router;
