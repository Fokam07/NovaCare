// ── Enums ──────────────────────────────────────────
export enum UserRole {
  ADMIN = 'ADMIN',
  SECRETARY = 'SECRETARY',
  DOCTOR = 'DOCTOR',
  NURSE = 'NURSE',
  PATIENT = 'PATIENT',
}

export enum TriagePriority {
  NORMAL = 'NORMAL',
  URGENCE = 'URGENCE',
}

// ── User Types ──────────────────────────────────────
export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
  updated_at?: Date;
}

export interface JWTPayload {
  id: string;
  email: string;
  role: UserRole;
  sub?: string; // subject, standard JWT claim
}

// ── Patient Types ───────────────────────────────────
export interface Patient {
  id: string;
  user_id?: string;
  sexe: string;
  date_naissance: Date;
  telephone: string;
  adresse: string;
  created_at: Date;
  user?: User;
}

// ── Doctor Types ────────────────────────────────────
export interface Doctor {
  id: string;
  user_id: string;
  specialite: string;
  numero_ordre: string;
  created_at: Date;
  user?: User;
}

// ── Nurse Types ─────────────────────────────────────
export interface Nurse {
  id: string;
  user_id: string;
  service: string;
  created_at: Date;
  user?: User;
}

// ── Vital Signs Types ───────────────────────────────
export interface VitalSigns {
  id: string;
  patient_id: string;
  nurse_id: string;
  poids: number;
  taille: number;
  temperature: number;
  tension: string;
  date_mesure: Date;
  created_at: Date;
}

// ── Triage Types ────────────────────────────────────
export interface Triage {
  id: string;
  patient_id: string;
  nurse_id: string;
  motif: string;
  priorite: TriagePriority;
  doctor_id?: string;
  created_at: Date;
  updated_at?: Date;
}

// ── Consultation Types ──────────────────────────────
export interface Consultation {
  id: string;
  patient_id: string;
  doctor_id: string;
  triage_id: string;
  motif: string;
  diagnostic: string;
  prescription: string;
  date_consultation: Date;
  created_at: Date;
}

// ── Prescription Types ──────────────────────────────
export interface Prescription {
  id: string;
  consultation_id: string;
  medicament: string;
  dosage: string;
  duree: string;
  created_at: Date;
}

// ── Access Logs Types ───────────────────────────────
export interface AccessLog {
  id: string;
  user_id: string;
  action: string;
  entity: string;
  timestamp: Date;
  ip_address: string;
}

// ── Request Extensions ──────────────────────────────
export interface AuthenticatedRequest {
  user?: JWTPayload;
  ip: string;
}

// ── Permissions ─────────────────────────────────────
export enum Permission {
  // Patient permissions
  VIEW_OWN_DATA = 'view_own_data',
  VIEW_CONSULTATIONS = 'view_consultations',
  VIEW_PRESCRIPTIONS = 'view_prescriptions',
  VIEW_VITAL_SIGNS = 'view_vital_signs',

  // Secretary permissions
  MANAGE_PATIENTS = 'manage_patients',
  CREATE_PATIENT_ACCOUNT = 'create_patient_account',
  ASSIGN_DOCTOR = 'assign_doctor',
  MANAGE_WAITING_LIST = 'manage_waiting_list',

  // Nurse permissions
  CREATE_PATIENT = 'create_patient',
  UPDATE_PATIENT = 'update_patient',
  CREATE_VITAL_SIGNS = 'create_vital_signs',
  CREATE_TRIAGE = 'create_triage',

  // Doctor permissions
  VIEW_ASSIGNED_PATIENTS = 'view_assigned_patients',
  CREATE_CONSULTATION = 'create_consultation',
  UPDATE_CONSULTATION = 'update_consultation',
  VIEW_VITAL_SIGNS_DOCTOR = 'view_vital_signs_doctor',
  MANAGE_HOSPITALIZATION = 'manage_hospitalization',

  // Admin permissions
  CREATE_USER = 'create_user',
  UPDATE_USER = 'update_user',
  DELETE_USER = 'delete_user',
  MANAGE_ROLES = 'manage_roles',
  VIEW_ACCESS_LOGS = 'view_access_logs',
  MANAGE_SYSTEM = 'manage_system',
}

// ── Role-Permission Mapping ────────────────────────
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.PATIENT]: [
    Permission.VIEW_OWN_DATA,
    Permission.VIEW_CONSULTATIONS,
    Permission.VIEW_PRESCRIPTIONS,
    Permission.VIEW_VITAL_SIGNS,
  ],
  [UserRole.SECRETARY]: [
    Permission.MANAGE_PATIENTS,
    Permission.CREATE_PATIENT_ACCOUNT,
    Permission.ASSIGN_DOCTOR,
    Permission.MANAGE_WAITING_LIST,
  ],
  [UserRole.NURSE]: [
    Permission.CREATE_PATIENT,
    Permission.UPDATE_PATIENT,
    Permission.CREATE_VITAL_SIGNS,
    Permission.CREATE_TRIAGE,
    Permission.VIEW_VITAL_SIGNS,
  ],
  [UserRole.DOCTOR]: [
    Permission.VIEW_ASSIGNED_PATIENTS,
    Permission.CREATE_CONSULTATION,
    Permission.UPDATE_CONSULTATION,
    Permission.VIEW_VITAL_SIGNS_DOCTOR,
    Permission.VIEW_OWN_DATA,
    Permission.MANAGE_HOSPITALIZATION,
  ],
  [UserRole.ADMIN]: [
    Permission.CREATE_USER,
    Permission.UPDATE_USER,
    Permission.DELETE_USER,
    Permission.MANAGE_ROLES,
    Permission.VIEW_ACCESS_LOGS,
    Permission.MANAGE_SYSTEM,
    Permission.MANAGE_PATIENTS,
  ],
};

// ── DTO Types ───────────────────────────────────────
export interface CreateUserDTO {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface CreatePatientDTO {
  nom: string;
  prenom: string;
  sexe: string;
  date_naissance: string;
  telephone: string;
  adresse: string;
}

export interface CreateVitalSignsDTO {
  patient_id: string;
  poids: number;
  taille: number;
  temperature: number;
  tension: string;
}

export interface CreateTriageDTO {
  patient_id: string;
  motif: string;
  priorite: TriagePriority;
}

export interface CreateConsultationDTO {
  patient_id: string;
  triage_id: string;
  motif: string;
  diagnostic: string;
  prescription: string;
}
