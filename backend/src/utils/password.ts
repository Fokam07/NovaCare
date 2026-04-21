import bcryptjs from 'bcryptjs';

const SALT_ROUNDS = 12;

// ── Hash Password ──────────────────────────────────
export async function hashPassword(password: string): Promise<string> {
  // Validate password strength
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }

  // Password entropy check (must contain uppercase, lowercase, digits, special chars)
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasDigits = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  const strength = [hasUppercase, hasLowercase, hasDigits, hasSpecial].filter(
    Boolean,
  ).length;

  if (strength < 3) {
    throw new Error(
      'Password must contain uppercase, lowercase, digits, and special characters',
    );
  }

  return bcryptjs.hash(password, SALT_ROUNDS);
}

// ── Compare Password ──────────────────────────────
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(password, hash);
}

// ── Validate Password Format ──────────────────────
export function validatePasswordFormat(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain uppercase letters');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain lowercase letters');
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain digits');
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain special characters');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
