import { prisma } from '../db/prisma';
import {
  encryptVitalSigns,
  decryptVitalSigns,
} from '../utils/crypto';
import { logAccess, AUDIT_ACTIONS } from '../utils/audit';
import { CreateVitalSignsDTO } from '../types';
import logger from '../utils/logger';

// ── Create Vital Signs ─────────────────────────────
export async function createVitalSigns(
  data: CreateVitalSignsDTO,
  patientId: string,
  nurseId: string,
  ipAddress: string,
) {
  try {
    const encryptedData = encryptVitalSigns(data);

    const vital = await prisma.vitalSigns.create({
      data: {
        poids: data.poids,
        taille: data.taille,
        temperature: data.temperature,
        tension: encryptedData.tension,
        patient_id: patientId,
        nurse_id: nurseId,
        date_mesure: new Date(),
      },
    });

    if (vital) {
      await logAccess(nurseId, AUDIT_ACTIONS.VITAL_SIGNS_CREATED, 'vital_signs', ipAddress);
    }

    return vital ? (decryptVitalSigns(vital as any) as any) : null;
  } catch (error) {
    logger.error('Error creating vital signs', { error });
    throw error;
  }
}

// ── Get Vital Signs by ID ──────────────────────────
export async function getVitalSignsById(id: string) {
  try {
    const result = await prisma.vitalSigns.findUnique({
      where: { id },
    });

    return result ? (decryptVitalSigns(result as any) as any) : null;
  } catch (error) {
    logger.error('Error fetching vital signs by id', { error });
    return null;
  }
}

// ── Get Patient Vital Signs ────────────────────────
export async function getPatientVitalSigns(
  patientId: string,
  limit = 50,
) {
  try {
    const result = await prisma.vitalSigns.findMany({
      where: { patient_id: patientId },
      orderBy: { date_mesure: 'desc' },
      take: limit,
    });

    return result.map(v => decryptVitalSigns(v as any) as any);
  } catch (error) {
    logger.error('Error fetching patient vital signs', { error });
    return [];
  }
}

// ── Get Latest Vital Signs for Patient ────────────
export async function getLatestVitalSigns(patientId: string) {
  try {
    const result = await prisma.vitalSigns.findFirst({
      where: { patient_id: patientId },
      orderBy: { date_mesure: 'desc' },
    });

    return result ? (decryptVitalSigns(result as any) as any) : null;
  } catch (error) {
    logger.error('Error fetching latest vital signs', { error });
    return null;
  }
}

// ── Update Vital Signs ─────────────────────────────
export async function updateVitalSigns(
  id: string,
  data: Partial<CreateVitalSignsDTO>,
  ipAddress: string,
) {
  try {
    const encryptedData = encryptVitalSigns(data);
    const updated = await prisma.vitalSigns.update({
      where: { id },
      data: encryptedData,
    });

    if (updated) {
      await logAccess(undefined, AUDIT_ACTIONS.VITAL_SIGNS_CREATED, 'vital_signs', ipAddress);
    }

    return updated ? (decryptVitalSigns(updated as any) as any) : null;
  } catch (error) {
    logger.error('Error updating vital signs', { error });
    return null;
  }
}

// ── Get Vital Signs Statistics ─────────────────────
export async function getVitalSignsStats(patientId: string) {
  try {
    const vitals = await prisma.vitalSigns.findMany({
      where: { patient_id: patientId },
      orderBy: { date_mesure: 'desc' },
      take: 100,
    });

    if (vitals.length === 0) {
      return null;
    }

    const weights = vitals.map((v: any) => v.poids).filter(Boolean);
    const heights = vitals.map((v: any) => v.taille).filter(Boolean);
    const temps = vitals.map((v: any) => v.temperature).filter(Boolean);

    return {
      weight_avg: weights.length ? weights.reduce((a: any, b: any) => a + b) / weights.length : 0,
      weight_max: weights.length ? Math.max(...weights) : 0,
      weight_min: weights.length ? Math.min(...weights) : 0,

      height_avg: heights.length ? heights.reduce((a: any, b: any) => a + b) / heights.length : 0,
      height_max: heights.length ? Math.max(...heights) : 0,
      height_min: heights.length ? Math.min(...heights) : 0,

      temp_avg: temps.length ? temps.reduce((a: any, b: any) => a + b) / temps.length : 0,
      temp_max: temps.length ? Math.max(...temps) : 0,
      temp_min: temps.length ? Math.min(...temps) : 0,

      latest_date: vitals[0]?.date_mesure,
      count: vitals.length,
    };
  } catch (error) {
    logger.error('Error fetching vital signs stats', { error });
    return null;
  }
}

// ── Get Vital Signs by Date Range ──────────────────
export async function getVitalSignsByDateRange(
  patientId: string,
  startDate: Date,
  endDate: Date,
): Promise<any[]> {
  try {
    const result = await prisma.vitalSigns.findMany({
      where: {
        patient_id: patientId,
        date_mesure: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date_mesure: 'desc' },
    });

    return result.map((v: any) => decryptVitalSigns(v as any) as any);
  } catch (error) {
    logger.error('Error fetching vital signs by date range', { error });
    return [];
  }
}

// ── Check Abnormal Vital Signs ─────────────────────
export function checkAbnormalVitals(vitals: any): string[] {
  const abnormalities: string[] = [];

  // Temperature check
  if (vitals.temperature > 38.5) {
    abnormalities.push('Fever detected');
  }

  // Weight check
  if (vitals.poids > 200) {
    abnormalities.push('High weight');
  }

  // Tension check
  const [systolic, diastolic] = vitals.tension.split('/').map(Number);
  if ((systolic ?? 0) > 160 || (diastolic ?? 0) > 100) {
    abnormalities.push('High blood pressure');
  }
  if ((systolic ?? 0) < 90 || (diastolic ?? 0) < 60) {
    abnormalities.push('Low blood pressure');
  }

  return abnormalities;
}
