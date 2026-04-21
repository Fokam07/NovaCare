import { prisma } from '../db/prisma';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';

// ── Create Consultation ────────────────────────────
export async function createConsultation(
  patientId: string,
  doctorId: string,
  triageId: string,
  motif: string,
  diagnostic: string,
  prescription: string | null,
  ipAddress: string,
) {
  try {
    const consultation = await prisma.consultation.create({
      data: {
        patient_id: patientId,
        doctor_id: doctorId,
        triage_id: triageId,
        motif,
        diagnostic,
        prescription: prescription || '',
      },
      include: {
        patient: true,
        doctor: { include: { user: true } },
        prescriptions: true,
      },
    });

    await logAccess(
      doctorId,
      AUDIT_ACTIONS.CONSULTATION_CREATED,
      'consultations',
      ipAddress,
    );

    return consultation;
  } catch (error) {
    logger.error('Error creating consultation', { error });
    throw error;
  }
}

// ── Get Consultation by ID ─────────────────────────
export async function getConsultationById(id: string) {
  try {
    return await prisma.consultation.findUnique({
      where: { id },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
        prescriptions: true,
      },
    });
  } catch (error) {
    logger.error('Error fetching consultation', { error });
    return null;
  }
}

// ── Get Consultation with Details ──────────────────
export async function getConsultationWithDetails(id: string) {
  try {
    return await prisma.consultation.findUnique({
      where: { id },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
        triage: { include: { nurse: { include: { user: true } } } },
        prescriptions: true,
      },
    });
  } catch (error) {
    logger.error('Error fetching consultation details', { error });
    return null;
  }
}

// ── Get Patient Consultations ──────────────────────
export async function getPatientConsultations(patientId: string) {
  try {
    return await prisma.consultation.findMany({
      where: { patient_id: patientId },
      include: {
        doctor: { include: { user: true } },
        prescriptions: true,
      },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching patient consultations', { error });
    return [];
  }
}

// ── Get Doctor Consultations ───────────────────────
export async function getDoctorConsultations(doctorId: string) {
  try {
    return await prisma.consultation.findMany({
      where: { doctor_id: doctorId },
      include: {
        patient: { include: { user: true } },
        prescriptions: true,
      },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching doctor consultations', { error });
    return [];
  }
}

// ── Get Doctor Consultation Count ──────────────────
export async function getDoctorConsultationCount(doctorId: string): Promise<number> {
  try {
    return await prisma.consultation.count({
      where: { doctor_id: doctorId },
    });
  } catch (error) {
    logger.error('Error counting doctor consultations', { error });
    return 0;
  }
}

// ── Update Consultation ────────────────────────────
export async function updateConsultation(
  id: string,
  data: any,
  ipAddress: string,
) {
  try {
    const consultation = await prisma.consultation.update({
      where: { id },
      data,
      include: {
        patient: true,
        doctor: true,
        prescriptions: true,
      },
    });

    await logAccess(
      consultation.doctor_id,
      AUDIT_ACTIONS.CONSULTATION_UPDATED,
      `consultations:${id}`,
      ipAddress,
    );

    return consultation;
  } catch (error) {
    logger.error('Error updating consultation', { error });
    throw error;
  }
}

// ── Create Prescription ────────────────────────────
export async function createPrescription(
  consultationId: string,
  medicament: string,
  dosage: string,
  duree: string,
  _ipAddress: string,
) {
  try {
    const prescription = await prisma.prescription.create({
      data: {
        consultation_id: consultationId,
        medicament,
        dosage,
        duree,
      },
    });

    // Update consultation's prescription field
    const consultation = await prisma.consultation.findUnique({
      where: { id: consultationId },
    });

    if (consultation) {
      const existingPrescription = consultation.prescription
        ? `${consultation.prescription}\n${medicament} - ${dosage} - ${duree}`
        : `${medicament} - ${dosage} - ${duree}`;

      await prisma.consultation.update({
        where: { id: consultationId },
        data: { prescription: existingPrescription },
      });
    }

    return prescription;
  } catch (error) {
    logger.error('Error creating prescription', { error });
    throw error;
  }
}

// ── Get Consultation Prescriptions ─────────────────
export async function getConsultationPrescriptions(consultationId: string) {
  try {
    return await prisma.prescription.findMany({
      where: { consultation_id: consultationId },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching prescriptions', { error });
    return [];
  }
}

// ── Get Patient Prescriptions ──────────────────────
export async function getPatientPrescriptions(patientId: string) {
  try {
    const consultations = await prisma.consultation.findMany({
      where: { patient_id: patientId },
      include: { prescriptions: true },
      orderBy: { created_at: 'desc' },
    });

    return consultations.flatMap((c: any) => c.prescriptions);
  } catch (error) {
    logger.error('Error fetching patient prescriptions', { error });
    return [];
  }
}

// ── Get Consultation Statistics ────────────────────
export async function getConsultationStats() {
  try {
    const total = await prisma.consultation.count();
    const thisMonth = await prisma.consultation.count({
      where: {
        created_at: {
          gte: new Date(new Date().setDate(1)),
        },
      },
    });

    return { total, thisMonth };
  } catch (error) {
    logger.error('Error fetching consultation stats', { error });
    return {};
  }
}
