import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireSecretary } from '../middleware/rbac';
import * as secretaryService from '../services/secretary';
import { isValidDate, isValidPhoneNumber } from '../utils/validation';
import logger from '../utils/logger';

const router = Router();

// All secretary routes require authentication and secretary role
router.use(authMiddleware, requireSecretary(), ipCaptureMiddleware);

/**
 * @swagger
 * tags:
 *   name: Secretary
 *   description: Opérations réservées aux secrétaires
 */

/**
 * @swagger
 * /secretary/profile:
 *   get:
 *     summary: Récupérer le profil de la secrétaire
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré avec succès
 */
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const profile = await secretaryService.getSecretaryProfile(req.user!.id);

    if (!profile) {
      res.status(404).json({ error: 'Secretary profile not found' });
      return;
    }

    res.json({
      message: 'Profile retrieved',
      data: profile,
    });
  } catch (error) {
    logger.error('Get secretary profile error', { error });
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * @swagger
 * /secretary/patients:
 *   post:
 *     summary: Créer un nouveau patient
 *     tags: [Secretary]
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
    const { nom, prenom, sexe, date_naissance, telephone, adresse } = req.body;

    if (!nom || !prenom || !sexe || !date_naissance || !telephone || !adresse) {
      res.status(400).json({
        error: 'Required fields: nom, prenom, sexe, date_naissance, telephone, adresse',
      });
      return;
    }

    if (!isValidDate(date_naissance)) {
      res.status(400).json({ error: 'Invalid date format (YYYY-MM-DD)' });
      return;
    }

    if (!isValidPhoneNumber(telephone)) {
      res.status(400).json({ error: 'Invalid phone number' });
      return;
    }

    const patient = await secretaryService.createPatientWithAccount(
      { nom, prenom, sexe, date_naissance, telephone, adresse },
      req.user!.id,
      req.ip || 'unknown',
    );

    res.status(201).json({
      message: 'Patient created successfully',
      success: true,
      patient: patient,
    });
  } catch (error) {
    logger.error('Create patient error', { error });
    res.status(500).json({ error: 'Failed to create patient' });
  }
});

/**
 * @swagger
 * /secretary/patients/{patientId}/doctor:
 *   post:
 *     summary: Assigner un médecin à un patient
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctor_id]
 *             properties:
 *               doctor_id: { type: string }
 *     responses:
 *       200:
 *         description: Médecin assigné avec succès
 */
router.post('/patients/:patientId/doctor', async (req: Request, res: Response) => {
  try {
    const { doctor_id } = req.body;
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';

    if (!doctor_id) {
      res.status(400).json({ error: 'doctor_id is required' });
      return;
    }

    const patient = await secretaryService.assignDoctorToPatient(
      patientId,
      doctor_id,
      req.user!.id,
      req.ip || 'unknown',
    );

    res.json({
      message: 'Doctor assigned successfully',
      data: patient,
    });
  } catch (error) {
    logger.error('Assign doctor error', { error });
    res.status(500).json({ error: (error as any).message || 'Failed to assign doctor' });
  }
});

/**
 * @swagger
 * /secretary/specialties:
 *   get:
 *     summary: Récupérer toutes les spécialités
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des spécialités
 */
router.get('/specialties', async (_req: Request, res: Response) => {
  try {
    const specialties = await secretaryService.getAllSpecialties();

    res.json({
      message: 'Specialties retrieved',
      data: specialties,
    });
  } catch (error) {
    logger.error('Get specialties error', { error });
    res.status(500).json({ error: 'Failed to fetch specialties' });
  }
});

/**
 * @swagger
 * /secretary/doctors/available:
 *   get:
 *     summary: Récupérer les médecins disponibles par spécialité
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: specialty_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Médecins disponibles
 */
router.get('/doctors/available', async (req: Request, res: Response) => {
  try {
    const { specialty_id } = req.query;

    if (!specialty_id) {
      res.status(400).json({
        error: 'Query parameter required: specialty_id',
      });
      return;
    }

    const doctors = await secretaryService.getAvailableDoctorsBySpecialty(specialty_id as string);

    res.json({
      message: 'Available doctors retrieved',
      data: doctors,
    });
  } catch (error) {
    logger.error('Get available doctors error', { error });
    res.status(500).json({ error: 'Failed to fetch available doctors' });
  }
});

/**
 * @swagger
 * /secretary/waiting-list:
 *   get:
 *     summary: Récupérer la liste d'attente
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: specialty_id
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Liste d'attente
 */
router.get('/waiting-list', async (req: Request, res: Response) => {
  try {
    const { specialty_id } = req.query;

    const waitingList = await secretaryService.getWaitingList(specialty_id as string | undefined);

    res.json({
      message: 'Waiting list retrieved',
      data: waitingList,
    });
  } catch (error) {
    logger.error('Get waiting list error', { error });
    res.status(500).json({ error: 'Failed to fetch waiting list' });
  }
});

/**
 * @swagger
 * /secretary/waiting-list:
 *   post:
 *     summary: Ajouter un patient à la liste d'attente
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patient_id, specialty_id]
 *             properties:
 *               patient_id: { type: string }
 *               specialty_id: { type: string }
 *     responses:
 *       201:
 *         description: Patient ajouté à la liste d'attente
 */
router.post('/waiting-list', async (req: Request, res: Response) => {
  try {
    const { patient_id, specialty_id } = req.body;

    if (!patient_id || !specialty_id) {
      res.status(400).json({
        error: 'Required fields: patient_id, specialty_id',
      });
      return;
    }

    const result = await secretaryService.addPatientToWaitingList(
      patient_id,
      specialty_id,
      req.user!.id,
      req.ip || 'unknown',
    );

    res.status(201).json({
      message: 'Patient added to waiting list',
      data: result,
    });
  } catch (error) {
    logger.error('Add to waiting list error', { error });
    res.status(500).json({ error: (error as any).message || 'Failed to add to waiting list' });
  }
});

/**
 * @swagger
 * /secretary/waiting-list/{patientId}:
 *   delete:
 *     summary: Retirer un patient de la liste d'attente
 *     tags: [Secretary]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Patient retire de la liste d'attente
 */
router.delete('/waiting-list/:patientId', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' 
      ? req.params.patientId 
      : req.params.patientId?.[0] || '';

    const result = await secretaryService.removePatientFromWaitingList(
      patientId,
      req.user!.id,
      req.ip || 'unknown',
    );

    res.json({
      message: 'Patient removed from waiting list',
      data: result,
    });
  } catch (error) {
    logger.error('Remove from waiting list error', { error });
    res.status(500).json({ error: 'Failed to remove from waiting list' });
  }
});

export default router;
