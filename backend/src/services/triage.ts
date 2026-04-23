import { prisma } from '../db/prisma';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';

// ── Create Triage ────────────────────────────────
export async function createTriage(
  patientId: string,
  nurseId: string,
  motif: string,
  urgence: string = 'NORMAL',
  ipAddress: string,
) {
  try {
    // Map incoming urgence values to valid enum values
    const urgenceMap: { [key: string]: string } = {
      'NORMAL': 'NORMAL',
      'URGENCE': 'URGENCE',
      'STABLE': 'NORMAL',
      'URGENT': 'URGENCE',
      'CRITICAL': 'URGENCE'
    };

    const validUrgence = urgenceMap[urgence] || 'NORMAL';

    const triage = await prisma.triage.create({
      data: {
        patient_id: patientId,
        nurse_id: nurseId,
        motif,
        urgence: validUrgence as any,
        status: 'EN_ATTENTE',
      },
    });

    await logAccess(nurseId, AUDIT_ACTIONS.TRIAGE_CREATED, 'triage', ipAddress);
    return triage;
  } catch (error) {
    logger.error('Error creating triage', { error });
    throw error;
  }
}

// ── Get Triage by ID ────────────────────────────
export async function getTriageById(id: string) {
  try {
    return await prisma.triage.findUnique({
      where: { id },
      include: {
        patient: true,
        nurse: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });
  } catch (error) {
    logger.error('Error fetching triage', { error });
    return null;
  }
}

// ── Get Patient Triages ────────────────────────────
export async function getPatientTriages(patientId: string) {
  try {
    return await prisma.triage.findMany({
      where: { patient_id: patientId },
      include: {
        nurse: { include: { user: true } },
        doctor: { include: { user: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching patient triages', { error });
    return [];
  }
}

// ── Get Latest Triage for Patient ──────────────────
export async function getLatestTriageForPatient(patientId: string) {
  try {
    const result = await prisma.triage.findFirst({
      where: { patient_id: patientId },
      orderBy: { created_at: 'desc' },
    });

    return (result as any) || null;
  } catch (error) {
    logger.error('Error fetching latest triage', { error });
    return null;
  }
}

// ── Get Unassigned Triages ─────────────────────────
export async function getUnassignedTriages() {
  try {
    return await prisma.triage.findMany({
      where: {
        doctor_id: null,
        status: 'EN_ATTENTE',
      },
      include: {
        patient: { include: { user: true } },
        nurse: { include: { user: true } },
      },
      orderBy: [{ urgence: 'desc' }, { created_at: 'asc' }],
    });
  } catch (error) {
    logger.error('Error fetching unassigned triages', { error });
    return [];
  }
}

// ── Get Urgent Triages ─────────────────────────────
export async function getUrgentTriages() {
  try {
    return await prisma.triage.findMany({
      where: { urgence: 'URGENCE' },
      include: {
        patient: { include: { user: true } },
        nurse: { include: { user: true } },
        doctor: { include: { user: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching urgent triages', { error });
    return [];
  }
}

// ── Get Doctor Triages ─────────────────────────────
export async function getDoctorTriages(doctorId: string) {
  try {
    return await prisma.triage.findMany({
      where: { doctor_id: doctorId },
      include: {
        patient: { include: { user: true } },
        nurse: { include: { user: true } },
        consultation: true,
      },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching doctor triages', { error });
    return [];
  }
}

// ── Assign Doctor to Triage ────────────────────────
export async function assignDoctorToTriage(
  triageId: string,
  doctorId: string,
  _ipAddress: string,
) {
  try {
    const triage = await prisma.triage.update({
      where: { id: triageId },
      data: {
        doctor_id: doctorId,
        status: 'ASSIGNE',
      },
      include: {
        patient: true,
        doctor: { include: { user: true } },
      },
    });

    await logAccess(
      doctorId,
      AUDIT_ACTIONS.TRIAGE_UPDATED,
      `triage:${triageId}`,
      _ipAddress,
    );

    return triage;
  } catch (error) {
    logger.error('Error assigning doctor to triage', { error });
    throw error;
  }
}

// ── Complete Triage ────────────────────────────────
export async function completeTriageStatus(
  triageId: string,
  _ipAddress: string,
) {
  try {
    return await prisma.triage.update({
      where: { id: triageId },
      data: { status: 'TERMINE' },
    });
  } catch (error) {
    logger.error('Error completing triage', { error });
    throw error;
  }
}

// ── Get Triage Statistics ──────────────────────────
export async function getTriageStats() {
  try {
    const total = await prisma.triage.count();
    const pending = await prisma.triage.count({ where: { status: 'EN_ATTENTE' } });
    const assigned = await prisma.triage.count({ where: { status: 'ASSIGNE' } });
    const completed = await prisma.triage.count({ where: { status: 'TERMINE' } });
    const urgent = await prisma.triage.count({ where: { urgence: 'URGENCE' } });

    return { total, pending, assigned, completed, urgent };
  } catch (error) {
    logger.error('Error fetching triage stats', { error });
    return {};
  }
}
