import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { UserRole } from '../types';
import {
  startConsultation,
  endConsultation,
  getConsultationById,
  getPatientConsultations,
  getDoctorConsultations,
  getConsultationPrescriptions,
  createPrescription,
} from '../services/consultations';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Consultations
 *   description: Gestion des consultations médicales et des prescriptions
 */

// ── Middleware d'authentification ──────────────────
router.use(authMiddleware);

// ── GET /consultations (list all) ──────────────────
// Lister les consultations de l'utilisateur
router.get('/', async (req: Request, res: Response) => {
  try {
    if (req.user?.role === 'DOCTOR') {
      const consultations = await getDoctorConsultations(req.user.id);
      res.status(200).json({
        message: 'Doctor consultations retrieved',
        data: consultations,
      });
    } else if (req.user?.role === 'PATIENT') {
      const consultations = await getPatientConsultations(req.user.id);
      res.status(200).json({
        message: 'Patient consultations retrieved',
        data: consultations,
      });
    } else {
      res.status(400).json({ error: 'Invalid user role' });
    }
  } catch (error: any) {
    console.error('Error fetching consultations:', error);
    res.status(500).json({ error: error.message });
  }
});

// ── POST /consultations (create) ────────────────────
// Créer une consultation (alias pour /start)
router.post('/', requireRole(UserRole.DOCTOR), async (req: Request, res: Response) => {
  try {
    const { patient_id, triage_id, motif, diagnostic } = req.body;

    if (!patient_id || !triage_id || !motif || !diagnostic) {
      res.status(400).json({
        error: 'Required fields: patient_id, triage_id, motif, diagnostic',
      });
      return;
    }

    const consultation = await startConsultation(
      req.user!.id,
      patient_id,
      triage_id,
      motif,
      req.user?.id || '',
      req.ip || 'unknown',
    );

    res.status(201).json({
      message: 'Consultation created successfully',
      consultation,
    });
  } catch (error: any) {
    console.error('Error creating consultation:', error);
    res.status(400).json({ error: error.message });
  }
});

// ── GET /consultations (list all) ──────────────────
// Lister les consultations de l'utilisateur
router.get('/', async (req: Request, res: Response) => {
  try {
    if (req.user?.role === 'DOCTOR') {
      const consultations = await getDoctorConsultations(req.user.id);
      res.status(200).json({
        message: 'Doctor consultations retrieved',
        data: consultations,
      });
    } else if (req.user?.role === 'PATIENT') {
      const consultations = await getPatientConsultations(req.user.id);
      res.status(200).json({
        message: 'Patient consultations retrieved',
        data: consultations,
      });
    } else {
      res.status(400).json({ error: 'Invalid user role' });
    }
  } catch (error: any) {
    console.error('Error fetching consultations:', error);
    res.status(500).json({ error: error.message });
  }
});

// ── POST /consultations (create) ────────────────────
// Créer une consultation (alias pour /start)
router.post('/', requireRole(UserRole.DOCTOR), async (req: Request, res: Response) => {
  try {
    const { patient_id, triage_id, motif, diagnostic } = req.body;

    if (!patient_id || !triage_id || !motif || !diagnostic) {
      res.status(400).json({
        error: 'Required fields: patient_id, triage_id, motif, diagnostic',
      });
      return;
    }

    const consultation = await startConsultation(
      req.user!.id,
      patient_id,
      triage_id,
      motif,
      req.user?.id || '',
      req.ip || 'unknown',
    );

    res.status(201).json({
      message: 'Consultation created successfully',
      consultation,
    });
  } catch (error: any) {
    console.error('Error creating consultation:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @swagger
 * /consultations/start:
 *   post:
 *     summary: Démarrer une nouvelle consultation
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctor_id, patient_id, triage_id, motif]
 *             properties:
 *               doctor_id:
 *                 type: string
 *               patient_id:
 *                 type: string
 *               triage_id:
 *                 type: string
 *               motif:
 *                 type: string
 *     responses:
 *       201:
 *         description: Consultation démarrée avec succès
 *       400:
 *         description: Champs requis manquants ou erreur de données
 *       403:
 *         description: Non autorisé (seul le médecin concerné peut démarrer sa consultation)
 */
router.post('/start', requireRole(UserRole.DOCTOR), async (req: Request, res: Response) => {
  try {
    const { doctor_id, patient_id, triage_id, motif } = req.body;

    // Valider les champs requis
    if (!doctor_id || !patient_id || !triage_id || !motif) {
      res.status(400).json({
        error: 'Champs requis: doctor_id, patient_id, triage_id, motif',
      });
      return;
    }

    // Vérifier que le médecin fait la demande pour lui-même
    if (doctor_id !== req.user?.id) {
      res.status(403).json({ error: 'Non autorisé' });
      return;
    }

    const consultation = await startConsultation(
      doctor_id,
      patient_id,
      triage_id,
      motif,
      req.user?.id || '',
      req.ip || 'unknown',
    );

    res.status(201).json({
      message: 'Consultation démarrée',
      consultation,
    });
  } catch (error: any) {
    console.error('Erreur au démarrage de la consultation:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @swagger
 * /consultations/end:
 *   post:
 *     summary: Terminer une consultation en cours
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [consultation_id, diagnostic]
 *             properties:
 *               consultation_id:
 *                 type: string
 *               diagnostic:
 *                 type: string
 *     responses:
 *       200:
 *         description: Consultation terminée avec succès
 *       400:
 *         description: Champs requis manquants
 */
router.post('/end', requireRole(UserRole.DOCTOR), async (req: Request, res: Response) => {
  try {
    const { consultation_id, diagnostic } = req.body;

    // Valider les champs requis
    if (!consultation_id || !diagnostic) {
      res.status(400).json({
        error: 'Champs requis: consultation_id, diagnostic',
      });
      return;
    }

    const consultation = await endConsultation(
      consultation_id,
      diagnostic,
      req.user?.id || '',
      req.ip || 'unknown',
    );

    res.status(200).json({
      message: 'Consultation terminée',
      consultation,
    });
  } catch (error: any) {
    console.error('Erreur à la fin de la consultation:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @swagger
 * /consultations/{id}:
 *   get:
 *     summary: Obtenir les détails d'une consultation spécifique
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la consultation
 *     responses:
 *       200:
 *         description: Détails de la consultation récupérés
 *       403:
 *         description: Accès refusé (doit être le médecin, le patient ou un admin)
 *       404:
 *         description: Consultation introuvable
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as { id: string };

    const consultation = await getConsultationById(id);

    if (!consultation) {
      res.status(404).json({ error: 'Consultation introuvable' });
      return;
    }

    // Vérifier l'accès (patient, doctor ou admin)
    const isAuthorized =
      req.user?.role === 'ADMIN' ||
      req.user?.id === consultation.doctor_id ||
      req.user?.id === consultation.patient_id;

    if (!isAuthorized) {
      res.status(403).json({ error: 'Accès refusé' });
      return;
    }

    res.status(200).json(consultation);
  } catch (error: any) {
    console.error('Erreur lors de la récupération de la consultation:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /consultations/patient/{patientId}:
 *   get:
 *     summary: Obtenir toutes les consultations d'un patient
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du patient
 *     responses:
 *       200:
 *         description: Liste des consultations du patient
 *       403:
 *         description: Accès refusé
 */
router.get(
  '/patient/:patientId',
  requireRole(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN),
  async (req: Request, res: Response) => {
    try {
      const { patientId } = req.params as { patientId: string };

      // Vérifier l'accès
      if (
        req.user?.role !== 'ADMIN' &&
        req.user?.id !== patientId
      ) {
        res.status(403).json({ error: 'Accès refusé' });
        return;
      }

      const consultations = await getPatientConsultations(patientId);

      res.status(200).json(consultations);
    } catch (error: any) {
      console.error('Erreur lors de la récupération des consultations du patient:', error);
      res.status(500).json({ error: error.message });
    }
  },
);

/**
 * @swagger
 * /consultations/doctor/{doctorId}:
 *   get:
 *     summary: Obtenir toutes les consultations d'un médecin
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du médecin
 *     responses:
 *       200:
 *         description: Liste des consultations du médecin
 *       403:
 *         description: Accès refusé
 */
router.get(
  '/doctor/:doctorId',
  requireRole(UserRole.DOCTOR, UserRole.ADMIN),
  async (req: Request, res: Response) => {
    try {
      const { doctorId } = req.params as { doctorId: string };

      // Vérifier l'accès
      if (req.user?.role !== 'ADMIN' && req.user?.id !== doctorId) {
        res.status(403).json({ error: 'Accès refusé' });
        return;
      }

      const consultations = await getDoctorConsultations(doctorId);

      res.status(200).json(consultations);
    } catch (error: any) {
      console.error('Erreur lors de la récupération des consultations du médecin:', error);
      res.status(500).json({ error: error.message });
    }
  },
);

/**
 * @swagger
 * /consultations/{consultationId}/prescriptions:
 *   post:
 *     summary: Ajouter une prescription à une consultation
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la consultation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [medicament, dosage, duree]
 *             properties:
 *               medicament:
 *                 type: string
 *               dosage:
 *                 type: string
 *               duree:
 *                 type: string
 *     responses:
 *       201:
 *         description: Prescription ajoutée avec succès
 *       400:
 *         description: Champs requis manquants
 *       403:
 *         description: Non autorisé
 *       404:
 *         description: Consultation introuvable
 */
router.post(
  '/:consultationId/prescriptions',
  requireRole(UserRole.DOCTOR),
  async (req: Request, res: Response) => {
    try {
      const { consultationId } = req.params as { consultationId: string };
      const { medicament, dosage, duree } = req.body;

      // Valider les champs requis
      if (!medicament || !dosage || !duree) {
        res.status(400).json({
          error: 'Champs requis: medicament, dosage, duree',
        });
        return;
      }

      // Vérifier l'accès
      const consultation = await getConsultationById(consultationId);
      if (!consultation) {
        res.status(404).json({ error: 'Consultation introuvable' });
        return;
      }

      if (req.user?.id !== consultation.doctor_id) {
        res.status(403).json({ error: 'Non autorisé' });
        return;
      }

      const prescription = await createPrescription(
        consultationId,
        medicament,
        dosage,
        duree,
        req.ip || 'unknown',
      );

      res.status(201).json({
        message: 'Ordonnance ajoutée',
        prescription,
      });
    } catch (error: any) {
      console.error('Erreur lors de l\'ajout de l\'ordonnance:', error);
      res.status(500).json({ error: error.message });
    }
  },
);

/**
 * @swagger
 * /consultations/{consultationId}/prescriptions:
 *   get:
 *     summary: Obtenir toutes les prescriptions d'une consultation
 *     tags: [Consultations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la consultation
 *     responses:
 *       200:
 *         description: Liste des prescriptions récupérée
 */
router.get('/:consultationId/prescriptions', async (req: Request, res: Response) => {
  try {
    const { consultationId } = req.params as { consultationId: string };

    const prescriptions = await getConsultationPrescriptions(consultationId);

    res.status(200).json(prescriptions);
  } catch (error: any) {
    console.error('Erreur lors de la récupération des ordonnances:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
