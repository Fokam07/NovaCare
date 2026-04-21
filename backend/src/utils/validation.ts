// ── Email Validation ──────────────────────────────
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ── Phone Validation ──────────────────────────────
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

// ── UUID Validation ───────────────────────────────
export function isValidUUID(uuid: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

// ── Date Validation ───────────────────────────────
export function isValidDate(date: string | Date): boolean {
  try {
    const d = new Date(date);
    return d instanceof Date && !isNaN(d.getTime());
  } catch {
    return false;
  }
}

// ── Age Validation (for patients) ──────────────────
export function isValidAge(birthDate: Date): { valid: boolean; age: number } {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return {
    valid: age >= 0 && age <= 150,
    age,
  };
}

// ── Sanitize String (XSS Prevention) ────────────
export function sanitizeString(str: string): string {
  return str
    .replace(/[<>]/g, '') // Remove angle brackets
    .trim();
}

// ── Validate Specialite (Doctor) ───────────────────
export function isValidSpecialty(specialty: string): boolean {
  const validSpecialties = [
    'CARDIOLOGY',
    'DERMATOLOGY',
    'ORTHOPEDICS',
    'NEUROLOGY',
    'PSYCHIATRY',
    'GENERAL_PRACTICE',
    'PEDIATRICS',
    'GYNECOLOGY',
    'OPHTHALMOLOGY',
    'ENT',
  ];

  return validSpecialties.includes(specialty.toUpperCase());
}

// ── Validate Tension (Blood Pressure) ──────────────
export function isValidTension(tension: string): boolean {
  const tensionRegex = /^\d{2,3}\/\d{2,3}$/; // e.g., 120/80
  if (!tensionRegex.test(tension)) return false;

  const [systolic, diastolic] = tension.split('/').map(Number);
  const sys = systolic ?? 0;
  const dias = diastolic ?? 0;
  return sys >= 60 && sys <= 200 && dias >= 40 && dias <= 130;
}

// ── Validate Temperature ───────────────────────────
export function isValidTemperature(temp: number): boolean {
  return temp >= 35 && temp <= 42; // Normal range with some fever tolerance
}

// ── Validate Weight ────────────────────────────────
export function isValidWeight(weight: number): boolean {
  return weight > 0 && weight < 500; // kg
}

// ── Validate Height ───────────────────────────────
export function isValidHeight(height: number): boolean {
  return height > 50 && height < 250; // cm
}
