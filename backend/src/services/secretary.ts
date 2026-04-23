import { prisma } from '../db/prisma';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { encryptPatientData, decryptPatientData } from '../utils/crypto';
import { CreatePatientDTO } from '../types';
import logger from '../utils/logger';

// ── Create Patient (with auto-generated account) ───────────────────────────────
export async function createPatientWithAccount(
  patientData: CreatePatientDTO,
  secretaryId: string,
  ipAddress: string,
) {
  try {
    // Encrypt sensitive patient data
    const encryptedData = encryptPatientData(patientData);

    // Create patient without user account first (will be created later by patient)
    const patient = await prisma.patient.create({
      data: {
        ...(encryptedData as any),
        user_id: null, // No user yet, will be created when patient registers
        is_account_active: false, // Account not activated until patient registers
      } as any,
    });

    await logAccess(secretaryId, AUDIT_ACTIONS.PATIENT_CREATED, `patients:${patient.id}`, ipAddress);

    return decryptPatientData(patient as any) as any;
  } catch (error) {
    logger.error('Error creating patient with account', { error });
    throw error;
  }
}

// ── Assign Doctor to Patient ──────────────────────────────────────────────────
export async function assignDoctorToPatient(
  patientId: string,
  doctorId: string,
  secretaryId: string,
  ipAddress: string,
) {
  try {
    // Check if patient exists
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new Error('Patient not found');
    }

    // Check if doctor exists and get specialty
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { specialty: true },
    });

    if (!doctor) {
      throw new Error('Doctor not found');
    }

    // Update patient with assigned doctor
    const updatedPatient = await prisma.patient.update({
      where: { id: patientId },
      data: {
        assigned_doctor_id: doctorId,
      },
      include: {
        user: true,
      },
    });

    // Remove from waiting list if present
    await prisma.waitingList.deleteMany({
      where: { patient_id: patientId },
    });

    await logAccess(
      secretaryId,
      AUDIT_ACTIONS.PATIENT_VIEWED,
      `patient_assigned:${patientId}:doctor:${doctorId}`,
      ipAddress,
    );

    return decryptPatientData(updatedPatient as any) as any;
  } catch (error) {
    logger.error('Error assigning doctor to patient', { error });
    throw error;
  }
}

// ── Get Available Doctors by Specialty ────────────────────────────────────────
export async function getAvailableDoctorsBySpecialty(specialtyId: string) {
  try {
    const doctors = await prisma.doctor.findMany({
      where: {
        speciality_id: specialtyId,
        is_available: true,
      },
      include: {
        user: {
          select: {
            nom: true,
            prenom: true,
            email: true,
          },
        },
        specialty: true,
      },
    });

    return doctors;
  } catch (error) {
    logger.error('Error fetching available doctors', { error });
    return [];
  }
}

// ── Get Waiting List ────────────────────────────────────────────────────────
export async function getWaitingList(specialtyId?: string) {
  try {
    const waitingList = await prisma.waitingList.findMany({
      where: specialtyId ? { speciality_id: specialtyId } : {},
      include: {
        patient: {
          include: {
            user: {
              select: {
                nom: true,
                prenom: true,
                email: true,
              },
            },
          },
        },
        specialty: true,
      },
      orderBy: {
        created_at: 'asc',
      },
    });

    return waitingList.map((item) => ({
      id: item.id,
      patient_id: item.patient_id,
      patient_nom: item.patient.user?.nom,
      patient_prenom: item.patient.user?.prenom,
      patient_email: item.patient.user?.email,
      specialty: item.specialty.name,
      status: item.status,
      created_at: item.created_at,
    }));
  } catch (error) {
    logger.error('Error fetching waiting list', { error });
    return [];
  }
}

// ── Add Patient to Waiting List ─────────────────────────────────────────────
export async function addPatientToWaitingList(
  patientId: string,
  specialtyId: string,
  secretaryId: string,
  ipAddress: string,
) {
  try {
    // Check if patient already in waiting list
    const existing = await prisma.waitingList.findUnique({
      where: { patient_id: patientId },
    });

    if (existing) {
      throw new Error('Patient already in waiting list');
    }

    const waitingListEntry = await prisma.waitingList.create({
      data: {
        patient_id: patientId,
        speciality_id: specialtyId,
      },
      include: {
        patient: true,
        specialty: true,
      },
    });

    await logAccess(
      secretaryId,
      AUDIT_ACTIONS.PATIENT_VIEWED,
      `patient_to_waiting_list:${patientId}`,
      ipAddress,
    );

    return waitingListEntry;
  } catch (error) {
    logger.error('Error adding patient to waiting list', { error });
    throw error;
  }
}

// ── Remove Patient from Waiting List ────────────────────────────────────────
export async function removePatientFromWaitingList(
  patientId: string,
  secretaryId: string,
  ipAddress: string,
) {
  try {
    await prisma.waitingList.delete({
      where: { patient_id: patientId },
    });

    await logAccess(
      secretaryId,
      AUDIT_ACTIONS.PATIENT_VIEWED,
      `patient_removed_from_waiting_list:${patientId}`,
      ipAddress,
    );

    return { success: true };
  } catch (error) {
    logger.error('Error removing patient from waiting list', { error });
    throw error;
  }
}

// ── Auto-assign Patient from Waiting List ─────────────────────────────────
export async function autoAssignFromWaitingList(
  specialtyId: string,
  doctorId: string,
) {
  try {
    // Get first patient in waiting list for this specialty
    const waitingPatient = await prisma.waitingList.findFirst({
      where: {
        speciality_id: specialtyId,
        status: 'EN_ATTENTE',
      },
      orderBy: {
        created_at: 'asc',
      },
    });

    if (!waitingPatient) {
      return null;
    }

    // Assign doctor to patient
    const updatedPatient = await prisma.patient.update({
      where: { id: waitingPatient.patient_id },
      data: {
        assigned_doctor_id: doctorId,
      },
    });

    // Update waiting list status
    await prisma.waitingList.update({
      where: { id: waitingPatient.id },
      data: {
        status: 'ASSIGNE',
      },
    });

    return updatedPatient;
  } catch (error) {
    logger.error('Error auto-assigning from waiting list', { error });
    return null;
  }
}

// ── Get All Specialties ────────────────────────────────────────────────────
export async function getAllSpecialties() {
  try {
    const specialties = await prisma.specialty.findMany({
      include: {
        doctors: {
          select: { id: true, is_available: true },
        },
      },
    });

    return specialties;
  } catch (error) {
    logger.error('Error fetching specialties', { error });
    return [];
  }
}

// ── Get Secretary Profile ──────────────────────────────────────────────────
export async function getSecretaryProfile(userId: string) {
  try {
    const secretary = await prisma.secretary.findUnique({
      where: { user_id: userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            nom: true,
            prenom: true,
            role: true,
          },
        },
      },
    });

    return secretary;
  } catch (error) {
    logger.error('Error fetching secretary profile', { error });
    return null;
  }
}
