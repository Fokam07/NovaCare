import { prisma } from '../db/prisma';
import {
  encryptPatientData,
  decryptPatientData,
} from '../utils/crypto';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { CreatePatientDTO } from '../types';
import logger from '../utils/logger';

// ── Create Patient ────────────────────────────────
export async function createPatient(
  data: CreatePatientDTO,
  userId: string | undefined,
  ipAddress: string,
) {
  try {
    const encryptedData = encryptPatientData(data);

    const patient = await prisma.patient.create({
      data: {
        ...(encryptedData as any),
        user_id: userId || null,
      } as any,
    });

    await logAccess(userId, AUDIT_ACTIONS.PATIENT_CREATED, 'patients', ipAddress);

    return decryptPatientData(patient as any) as any;
  } catch (error) {
    logger.error('Error creating patient', { error });
    throw error;
  }
}

// ── Get Patient by ID ──────────────────────────────
export async function getPatientById(id: string) {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            nom: true,
            prenom: true,
            email: true,
          },
        },
      },
    });

    if (!patient) return null;

    const decrypted = decryptPatientData(patient as any) as any;
    return {
      ...decrypted,
      nom: patient.user?.nom || '',
      prenom: patient.user?.prenom || '',
      email: patient.user?.email || '',
    };
  } catch (error) {
    logger.error('Error fetching patient by id', { error });
    return null;
  }
}

// ── Get Patient by User ID ─────────────────────────
export async function getPatientByUserId(userId: string) {
  try {
    const patient = await prisma.patient.findUnique({
      where: { user_id: userId },
      include: {
        user: {
          select: {
            nom: true,
            prenom: true,
            email: true,
          },
        },
      },
    });

    if (!patient) return null;

    const decrypted = decryptPatientData(patient as any) as any;
    return {
      ...decrypted,
      nom: patient.user?.nom || '',
      prenom: patient.user?.prenom || '',
      email: patient.user?.email || '',
    };
  } catch (error) {
    logger.error('Error fetching patient by userId', { error });
    return null;
  }
}

// ── Get All Patients ───────────────────────────────
export async function getAllPatients() {
  try {
    const patients = await prisma.patient.findMany({
      include: {
        user: {
          select: {
            nom: true,
            prenom: true,
            email: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return patients.map(p => {
      const decrypted = decryptPatientData(p as any) as any;
      return {
        ...decrypted,
        nom: p.user?.nom || '',
        prenom: p.user?.prenom || '',
        email: p.user?.email || '',
      };
    });
  } catch (error) {
    logger.error('Error fetching all patients', { error });
    return [];
  }
}

// ── Update Patient ────────────────────────────────
export async function updatePatient(
  id: string,
  data: Partial<CreatePatientDTO>,
  ipAddress: string,
) {
  try {
    const encryptedData = encryptPatientData(data);
    const updated = await prisma.patient.update({
      where: { id },
      data: encryptedData,
    });

    if (updated) {
      await logAccess(undefined, AUDIT_ACTIONS.PATIENT_UPDATED, `patients:${id}`, ipAddress);
    }

    return updated ? (decryptPatientData(updated as any) as any) : null;
  } catch (error) {
    logger.error('Error updating patient', { error });
    return null;
  }
}

// ── Delete Patient ────────────────────────────────
export async function deletePatient(id: string, ipAddress: string): Promise<boolean> {
  try {
    await prisma.patient.delete({ where: { id } });
    await logAccess(undefined, AUDIT_ACTIONS.USER_DELETED, `patients:${id}`, ipAddress);
    return true;
  } catch (error) {
    logger.error('Error deleting patient', { error });
    return false;
  }
}

// ── Search Patients ────────────────────────────────
export async function searchPatients(searchTerm: string) {
  try {
    const patients = await prisma.patient.findMany({
      where: {
        OR: [
          {
            user: {
              nom: { contains: searchTerm, mode: 'insensitive' },
            },
          },
          {
            user: {
              prenom: { contains: searchTerm, mode: 'insensitive' },
            },
          },
          {
            user: {
              email: { contains: searchTerm, mode: 'insensitive' },
            },
          },
          {
            telephone: { contains: searchTerm, mode: 'insensitive' },
          },
        ],
      },
      include: { user: true },
      take: 50,
      orderBy: { created_at: 'desc' },
    });

    return patients.map(p => decryptPatientData(p as any) as any);
  } catch (error) {
    logger.error('Error searching patients', { error });
    return [];
  }
}

// ── Get Patient with Complete Data ────────────────
export async function getPatientWithData(id: string) {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        user: true,
        vitalSigns: { orderBy: { date_mesure: 'desc' }, take: 10 },
        triages: { orderBy: { created_at: 'desc' }, take: 5 },
        consultations: {
          include: { prescriptions: true },
          orderBy: { created_at: 'desc' },
          take: 5,
        },
      },
    });

    if (!patient) return null;

    // If user doesn't exist (patient created by nurse), use patient ID as temporary name
    const userInfo = patient.user || { nom: 'Patient', prenom: id.substring(0, 8), email: 'N/A' };

    return {
      ...decryptPatientData(patient as any),
      vitalSigns: patient.vitalSigns.map((v: any) =>
        decryptPatientData(v as any)
      ),
      triages: patient.triages,
      consultations: patient.consultations,
      user: userInfo,
      nom: userInfo.nom,
      prenom: userInfo.prenom,
      email: userInfo.email,
    };
  } catch (error) {
    logger.error('Error fetching patient with data', { error });
    return null;
  }
}

// ── Get Patient Count ──────────────────────────────
export async function getPatientCount(): Promise<number> {
  try {
    return await prisma.patient.count();
  } catch (error) {
    logger.error('Error counting patients', { error });
    return 0;
  }
}
