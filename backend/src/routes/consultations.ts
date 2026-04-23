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

// ── POST /consultations/start ───────────────────────
// Démarrer une consultation (Médecin uniquement)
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

// ── POST /consultations/end ─────────────────────────
// Terminer une consultation (Médecin uniquement)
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

// ── GET /consultations/:id ─────────────────────────
// Obtenir les détails d'une consultation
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

// ── GET /consultations/patient/:id ─────────────────
// Obtenir les consultations d'un patient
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

// ── GET /consultations/doctor/:id ──────────────────
// Obtenir les consultations d'un médecin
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

// ── POST /consultations/:id/prescriptions ──────────
// Ajouter une ordonnance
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

// ── GET /consultations/:id/prescriptions ───────────
// Obtenir les ordonnances d'une consultation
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
