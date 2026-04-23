import CryptoJS from 'crypto-js';
import { config } from '../configs';
import logger from './logger';

const ENCRYPTION_KEY = config.encryption.key;

// ── Encrypt Sensitive Data (AES-256) ───────────────
export function encryptData(data: string): string {
  try {
    const encrypted = CryptoJS.AES.encrypt(data, ENCRYPTION_KEY).toString();
    return encrypted;
  } catch (error) {
    logger.error('Encryption error', { error });
    throw new Error('Failed to encrypt data');
  }
}

// ── Decrypt Sensitive Data (AES-256) ───────────────
export function decryptData(encryptedData: string): string {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY).toString(
      CryptoJS.enc.Utf8,
    );
    return decrypted;
  } catch (error) {
    logger.error('Decryption error', { error });
    throw new Error('Failed to decrypt data');
  }
}

// ── Fields to Encrypt for Patient Privacy ──────────
export const SENSITIVE_FIELDS = {
  patients: ['telephone', 'adresse', 'date_naissance', 'allergies', 'groupe_sanguin'],
  users: [], // Don't encrypt user names - email is enough for authentication
  vital_signs: ['tension'], // Medical data
};

// ── Encrypt Patient Data ───────────────────────────
export function encryptPatientData(patient: Record<string, any>): Record<string, any> {
  const encrypted = { ...patient };

  SENSITIVE_FIELDS.patients.forEach((field) => {
    if (encrypted[field]) {
      encrypted[field] = encryptData(encrypted[field]);
    }
  });

  return encrypted;
}

// ── Decrypt Patient Data ───────────────────────────
export function decryptPatientData(patient: Record<string, any>): Record<string, any> {
  const decrypted = { ...patient };

  SENSITIVE_FIELDS.patients.forEach((field) => {
    if (decrypted[field]) {
      try {
        decrypted[field] = decryptData(decrypted[field]);
      } catch {
        // If decryption fails, return as-is (might already be decrypted)
      }
    }
  });

  return decrypted;
}

// ── Encrypt User Data (nom, prenom, email) ────────
export function encryptUserData(user: Record<string, any>): Record<string, any> {
  const encrypted = { ...user };

  SENSITIVE_FIELDS.users.forEach((field) => {
    if (encrypted[field]) {
      encrypted[field] = encryptData(encrypted[field]);
    }
  });

  return encrypted;
}

// ── Decrypt User Data ──────────────────────────────
export function decryptUserData(user: Record<string, any>): Record<string, any> {
  const decrypted = { ...user };

  SENSITIVE_FIELDS.users.forEach((field) => {
    if (decrypted[field]) {
      try {
        const decryptedValue = decryptData(decrypted[field]);
        // Only update if decryption returns a non-empty value
        if (decryptedValue) {
          decrypted[field] = decryptedValue;
        }
        // Otherwise, keep the original value (it wasn't encrypted)
      } catch {
        // If decryption fails, keep original value as-is
        // This handles the case where data was never encrypted
      }
    }
  });

  return decrypted;
}

// ── Encrypt Vital Signs ────────────────────────────
export function encryptVitalSigns(vitals: Record<string, any>): Record<string, any> {
  const encrypted = { ...vitals };

  SENSITIVE_FIELDS.vital_signs.forEach((field) => {
    if (encrypted[field]) {
      encrypted[field] = encryptData(encrypted[field]);
    }
  });

  return encrypted;
}

// ── Decrypt Vital Signs ────────────────────────────
export function decryptVitalSigns(vitals: Record<string, any>): Record<string, any> {
  const decrypted = { ...vitals };

  SENSITIVE_FIELDS.vital_signs.forEach((field) => {
    if (decrypted[field]) {
      try {
        decrypted[field] = decryptData(decrypted[field]);
      } catch {
        // If decryption fails, return as-is
      }
    }
  });

  return decrypted;
}
