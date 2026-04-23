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

    if (consultation.doctor_id) {
      await logAccess(
        consultation.doctor_id,
        AUDIT_ACTIONS.CONSULTATION_UPDATED,
        `consultations:${id}`,
        ipAddress,
      );
    }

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

// ── Démarrer une consultation ──────────────────────
export async function startConsultation(
  doctorId: string,
  patientId: string,
  triageId: string,
  motif: string,
  userId: string,
  ipAddress: string,
) {
  try {
    // Vérifier que le médecin existe et est disponible
    const doctor: any = await prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new Error('Médecin introuvable');
    }

    // Vérifier la disponibilité (champ sera ajouté après migration)
    if (doctor.is_available === false) {
      throw new Error('Ce médecin est actuellement occupé');
    }

    // Vérifier que le patient existe
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      throw new Error('Patient introuvable');
    }

    // Créer la consultation
    const consultation: any = await prisma.consultation.create({
      data: {
        patient_id: patientId,
        doctor_id: doctorId,
        triage_id: triageId,
        motif,
        // Les champs suivants seront disponibles après la migration
        ...(true && { date_debut: new Date() }), // Ajoute date_debut si supporte
        diagnostic: '', // Ajoute un diagnostic vide temporaire
      } as any,
      include: {
        patient: true,
        doctor: true,
        triage: true,
      },
    });

    // Mettre à jour la disponibilité du médecin (sera supporté après migration)
    try {
      await prisma.doctor.update({
        where: { id: doctorId },
        data: { is_available: false } as any,
      });
    } catch (e) {
      // Le champ is_available sera ajouté après migration
      console.log('Note: Champ is_available sera disponible après migration');
    }

    // Journaliser l'action
    await logAccess(
      userId,
      'CONSULTATION_STARTED',
      'CONSULTATION',
      ipAddress,
    );

    return consultation;
  } catch (error: any) {
    throw error;
  }
}

// ── Terminer une consultation ──────────────────────
export async function endConsultation(
  consultationId: string,
  diagnostic: string,
  userId: string,
  ipAddress: string,
) {
  try {
    // Récupérer la consultation
    const consultation = await prisma.consultation.findUnique({
      where: { id: consultationId },
    });

    if (!consultation) {
      throw new Error('Consultation introuvable');
    }

    // Mettre à jour la consultation
    const updatedConsultation: any = await prisma.consultation.update({
      where: { id: consultationId },
      data: {
        diagnostic,
        // Les champs suivants seront disponibles après la migration
        ...(true && { date_fin: new Date() }), // Ajoute date_fin si supporté
      } as any,
      include: {
        patient: true,
        doctor: true,
        triage: true,
      },
    });

    // Remettre le médecin disponible (sera supporté après migration)
    if (consultation.doctor_id) {
      try {
        await prisma.doctor.update({
          where: { id: consultation.doctor_id },
          data: { is_available: true } as any,
        });
      } catch (e) {
        // Le champ is_available sera ajouté après migration
        console.log('Note: Champ is_available sera disponible après migration');
      }
    }

    // Journaliser l'action
    await logAccess(
      userId,
      'CONSULTATION_ENDED',
      'CONSULTATION',
      ipAddress,
    );

    return updatedConsultation;
  } catch (error: any) {
    throw error;
  }
}

// ── Obtenir les médecins disponibles ───────────────
export async function getAvailableDoctors(speciality?: string) {
  try {
    const where: any = {};
    if (speciality) {
      where.specialite = speciality;
    }

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        user: true,
        consultations: {
          where: { diagnostic: { not: '' } }, // Filtrer les consultations complétées
        },
      },
    });

    return doctors;
  } catch (error: any) {
    console.error('Erreur lors de la récupération des médecins disponibles:', error);
    return [];
  }
}
