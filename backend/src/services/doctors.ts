import { prisma } from '../db/prisma';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';

// ── Create Doctor ────────────────────────────────
export async function createDoctor(
  userId: string,
  speciality_id: string,
  numero_ordre: string | null,
  ipAddress: string,
) {
  try {
    const doctor = await prisma.doctor.create({
      data: {
        user_id: userId,
        speciality_id,
        numero_ordre: numero_ordre || undefined,
      },
      include: { user: true },
    });

    await logAccess(userId, AUDIT_ACTIONS.USER_CREATED, 'doctors', ipAddress);
    return doctor;
  } catch (error) {
    logger.error('Error creating doctor', { error });
    throw error;
  }
}

// ── Get Doctor by ID ────────────────────────────
export async function getDoctorById(id: string) {
  try {
    return await prisma.doctor.findUnique({
      where: { id },
      include: { user: true },
    });
  } catch (error) {
    logger.error('Error fetching doctor by id', { error });
    return null;
  }
}

// ── Get Doctor by User ID ──────────────────────────
export async function getDoctorByUserId(userId: string) {
  try {
    return await prisma.doctor.findUnique({
      where: { user_id: userId },
      include: { user: true },
    });
  } catch (error) {
    logger.error('Error fetching doctor by userId', { error });
    return null;
  }
}

// ── Get All Doctors ────────────────────────────────
export async function getAllDoctors() {
  try {
    return await prisma.doctor.findMany({
      include: { user: true },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching doctors', { error });
    return [];
  }
}

// ── Get Doctors by Specialty ────────────────────────
export async function getDoctorsBySpecialty(specialty: string) {
  try {
    return await prisma.doctor.findMany({
      where: { speciality_id: specialty },
      include: { user: true },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching doctors by specialty', { error });
    return [];
  }
}

// ── Get Doctor Workload ────────────────────────────
export async function getDoctorWorkload(doctorId: string) {
  try {
    const triages = await prisma.triage.count({
      where: { doctor_id: doctorId },
    });

    const consultations = await prisma.consultation.count({
      where: { doctor_id: doctorId },
    });

    return {
      doctor_id: doctorId,
      triages_count: triages,
      consultations_count: consultations,
      total_workload: triages + consultations,
    };
  } catch (error) {
    logger.error('Error fetching doctor workload', { error });
    return {};
  }
}

// ── Get All Doctors Workload ────────────────────────
export async function getAllDoctorsWorkload() {
  try {
    const doctors = await prisma.doctor.findMany({
      include: { user: true },
    });

    const workloads = await Promise.all(
      doctors.map(async (doctor: any) => ({
        ...doctor,
        workload: await getDoctorWorkload(doctor.id),
      })),
    );

    return workloads;
  } catch (error) {
    logger.error('Error fetching all doctors workload', { error });
    return [];
  }
}

// ── Update Doctor ──────────────────────────────────
export async function updateDoctor(
  id: string,
  data: any,
  ipAddress: string,
) {
  try {
    const doctor = await prisma.doctor.update({
      where: { id },
      data,
      include: { user: true },
    });

    await logAccess(doctor.user_id, AUDIT_ACTIONS.USER_UPDATED, `doctors:${id}`, ipAddress);
    return doctor;
  } catch (error) {
    logger.error('Error updating doctor', { error });
    throw error;
  }
}

// ── Delete Doctor ──────────────────────────────────
export async function deleteDoctor(id: string, ipAddress: string): Promise<boolean> {
  try {
    const doctor = await prisma.doctor.delete({ where: { id } });
    await logAccess(doctor.user_id, AUDIT_ACTIONS.USER_DELETED, `doctors:${id}`, ipAddress);
    return true;
  } catch (error) {
    logger.error('Error deleting doctor', { error });
    return false;
  }
}

// ── Get Doctor with Details ────────────────────────
export async function getDoctorWithDetails(doctorId: string) {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: {
        user: true,
        triages: {
          include: { patient: true },
          orderBy: { created_at: 'desc' },
          take: 20,
        },
        consultations: {
          include: { patient: true, prescriptions: true },
          orderBy: { created_at: 'desc' },
          take: 20,
        },
      },
    });
    return doctor;
  } catch (error) {
    logger.error('Error fetching doctor with details', { error });
    return null;
  }
}

// ── Get Doctor Count ───────────────────────────────
export async function getDoctorCount(): Promise<number> {
  try {
    return await prisma.doctor.count();
  } catch (error) {
    logger.error('Error counting doctors', { error });
    return 0;
  }
}
