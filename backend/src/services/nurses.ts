import { prisma } from '../db/prisma';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import logger from '../utils/logger';

// ── Create Nurse ────────────────────────────────
export async function createNurse(
  userId: string,
  speciality_id: string,
  service: string,
  ipAddress: string,
) {
  try {
    const nurse = await prisma.nurse.create({
      data: {
        user_id: userId,
        speciality_id,
        service,
      },
      include: { user: true },
    });

    await logAccess(userId, AUDIT_ACTIONS.USER_CREATED, 'nurses', ipAddress);
    return nurse;
  } catch (error) {
    logger.error('Error creating nurse', { error });
    throw error;
  }
}

// ── Get Nurse by ID ────────────────────────────
export async function getNurseById(id: string) {
  try {
    return await prisma.nurse.findUnique({
      where: { id },
      include: { user: true },
    });
  } catch (error) {
    logger.error('Error fetching nurse by id', { error });
    return null;
  }
}

// ── Get Nurse by User ID ────────────────────────
export async function getNurseByUserId(userId: string) {
  try {
    return await prisma.nurse.findUnique({
      where: { user_id: userId },
      include: { user: true },
    });
  } catch (error) {
    logger.error('Error fetching nurse by userId', { error });
    return null;
  }
}

// ── Get All Nurses ─────────────────────────────
export async function getAllNurses() {
  try {
    return await prisma.nurse.findMany({
      include: { user: true },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching nurses', { error });
    return [];
  }
}

// ── Get Nurses by Service ──────────────────────
export async function getNursesByService(service: string) {
  try {
    return await prisma.nurse.findMany({
      where: { service },
      include: { user: true },
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('Error fetching nurses by service', { error });
    return [];
  }
}

// ── Get Nurse Workload ────────────────────────
export async function getNurseWorkload(nurseId: string) {
  try {
    const vitalSigns = await prisma.vitalSigns.count({
      where: { nurse_id: nurseId },
    });

    const triages = await prisma.triage.count({
      where: { nurse_id: nurseId },
    });

    return {
      nurse_id: nurseId,
      vital_signs_count: vitalSigns,
      triages_count: triages,
      total_workload: vitalSigns + triages,
    };
  } catch (error) {
    logger.error('Error fetching nurse workload', { error });
    return {};
  }
}

// ── Get All Nurses Workload ─────────────────────
export async function getAllNursesWorkload() {
  try {
    const nurses = await prisma.nurse.findMany({
      include: { user: true },
    });

    const workloads = await Promise.all(
      nurses.map(async (nurse: any) => ({
        ...nurse,
        workload: await getNurseWorkload(nurse.id),
      })),
    );

    return workloads;
  } catch (error) {
    logger.error('Error fetching all nurses workload', { error });
    return [];
  }
}

// ── Get Nurse Activities ─────────────────────────
export async function getNurseActivities(nurseId: string) {
  try {
    const vitalSigns = await prisma.vitalSigns.findMany({
      where: { nurse_id: nurseId },
      orderBy: { created_at: 'desc' },
      take: 20,
    });

    const triages = await prisma.triage.findMany({
      where: { nurse_id: nurseId },
      orderBy: { created_at: 'desc' },
      take: 20,
    });

    return {
      vital_signs: vitalSigns,
      triages,
    };
  } catch (error) {
    logger.error('Error fetching nurse activities', { error });
    return { vital_signs: [], triages: [] };
  }
}

// ── Update Nurse ──────────────────────────────────
export async function updateNurse(
  id: string,
  data: any,
  ipAddress: string,
) {
  try {
    const nurse = await prisma.nurse.update({
      where: { id },
      data,
      include: { user: true },
    });

    await logAccess(nurse.user_id, AUDIT_ACTIONS.USER_UPDATED, `nurses:${id}`, ipAddress);
    return nurse;
  } catch (error) {
    logger.error('Error updating nurse', { error });
    throw error;
  }
}

// ── Delete Nurse ───────────────────────────────────
export async function deleteNurse(id: string, ipAddress: string): Promise<boolean> {
  try {
    const nurse = await prisma.nurse.delete({ where: { id } });
    await logAccess(nurse.user_id, AUDIT_ACTIONS.USER_DELETED, `nurses:${id}`, ipAddress);
    return true;
  } catch (error) {
    logger.error('Error deleting nurse', { error });
    return false;
  }
}

// ── Get Nurse with Details ────────────────────────
export async function getNurseWithDetails(nurseId: string) {
  try {
    const nurse = await prisma.nurse.findUnique({
      where: { id: nurseId },
      include: {
        user: true,
        triages: {
          include: { patient: true },
          orderBy: { created_at: 'desc' },
          take: 20,
        },
        vitalSigns: {
          include: { patient: true },
          orderBy: { date_mesure: 'desc' },
          take: 20,
        },
      },
    });
    return nurse;
  } catch (error) {
    logger.error('Error fetching nurse with details', { error });
    return null;
  }
}

// ── Get Nurse Count ────────────────────────────────
export async function getNurseCount(): Promise<number> {
  try {
    return await prisma.nurse.count();
  } catch (error) {
    logger.error('Error counting nurses', { error });
    return 0;
  }
}
