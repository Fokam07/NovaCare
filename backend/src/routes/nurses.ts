import { Router, Request, Response } from 'express';
import { authMiddleware, ipCaptureMiddleware } from '../middleware/auth';
import { requireNurse } from '../middleware/rbac';
import * as patientService from '../services/patients';
import * as vitalSignsService from '../services/vital-signs';
import * as triageService from '../services/triage';
import * as nursesService from '../services/nurses';
import { CreatePatientDTO } from '../types';
import { isValidDate, isValidPhoneNumber, isValidWeight, isValidHeight, isValidTemperature, isValidTension } from '../utils/validation';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';

const router = Router();

// All nurse routes require authentication and nurse role
router.use(authMiddleware, requireNurse(), ipCaptureMiddleware);

// ── Get Nurse Profile ──────────────────────────────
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
    console.error('Get nurse profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ── Get Nurse Workload ─────────────────────────────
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
    console.error('Get workload error:', error);
    res.status(500).json({ error: 'Failed to fetch workload' });
  }
});

// ── Create Patient ─────────────────────────────────
router.post('/patients', async (req: Request, res: Response) => {
  try {
    const { sexe, date_naissance, telephone, adresse } = req.body;

    // Validate input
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
      {
        sexe,
        date_naissance,
        telephone,
        adresse,
      },
      undefined,
      req.ip || 'unknown',
    );

    if (!patient) {
      res.status(500).json({ error: 'Failed to create patient' });
      return;
    }

    res.status(201).json({
      message: 'Patient created successfully',
      data: patient,
    });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ error: 'Failed to create patient' });
  }
});

// ── Get All Patients ───────────────────────────────
router.get('/patients', async (_req: Request, res: Response) => {
  try {
    const patients = await patientService.getAllPatients();

    res.json({
      message: 'Patients retrieved',
      data: patients,
    });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// ── Get Patient by ID ──────────────────────────────
router.get('/patients/:id', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0] || '';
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
    console.error('Get patient error:', error);
    res.status(500).json({ error: 'Failed to fetch patient' });
  }
});

// ── Update Patient ────────────────────────────────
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
    console.error('Update patient error:', error);
    res.status(500).json({ error: 'Failed to update patient' });
  }
});

// ── Create Vital Signs ─────────────────────────────
router.post('/vital-signs', async (req: Request, res: Response) => {
  try {
    const { patient_id, poids, taille, temperature, tension } = req.body;

    if (!patient_id || poids === undefined || taille === undefined || temperature === undefined || !tension) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Validate vital signs
    if (!isValidWeight(poids)) {
      res.status(400).json({ error: 'Invalid weight value' });
      return;
    }

    if (!isValidHeight(taille)) {
      res.status(400).json({ error: 'Invalid height value' });
      return;
    }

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
      { patient_id, poids, taille, temperature, tension },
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
    console.error('Create vital signs error:', error);
    res.status(500).json({ error: 'Failed to record vital signs' });
  }
});

// ── Get Patient Vital Signs ────────────────────────
router.get('/vital-signs/patient/:patientId', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';
    const vitalSigns = await vitalSignsService.getPatientVitalSigns(patientId);

    res.json({
      message: 'Vital signs retrieved',
      data: vitalSigns,
    });
  } catch (error) {
    console.error('Get vital signs error:', error);
    res.status(500).json({ error: 'Failed to fetch vital signs' });
  }
});

// ── Create Triage ──────────────────────────────────
router.post('/triage', async (req: Request, res: Response) => {
  try {
    const { patient_id, motif, priorite } = req.body;

    if (!patient_id || !motif) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const nurseData = await nursesService.getNurseByUserId(req.user!.id);
    if (!nurseData) {
      res.status(404).json({ error: 'Nurse not found' });
      return;
    }

    const triage = await triageService.createTriage(
      patient_id,
      nurseData.id,
      motif,
      priorite,
      req.ip || 'unknown',
    );

    if (!triage) {
      res.status(500).json({ error: 'Failed to create triage' });
      return;
    }

    res.status(201).json({
      message: 'Triage created successfully',
      data: triage,
    });
  } catch (error) {
    console.error('Create triage error:', error);
    res.status(500).json({ error: 'Failed to create triage' });
  }
});

// ── Get Patient Triages ────────────────────────────
router.get('/triage/patient/:patientId', async (req: Request, res: Response) => {
  try {
    const patientId = typeof req.params.patientId === 'string' ? req.params.patientId : req.params.patientId?.[0] || '';
    const triages = await triageService.getPatientTriages(patientId);

    res.json({
      message: 'Triages retrieved',
      data: triages,
    });
  } catch (error) {
    console.error('Get triages error:', error);
    res.status(500).json({ error: 'Failed to fetch triages' });
  }
});

export default router;
