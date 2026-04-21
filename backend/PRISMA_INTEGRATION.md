# 🗄️ Prisma ORM Integration Guide

## Overview

Prisma has been integrated into the Nova Médica backend to replace manual database queries with a type-safe, declarative ORM. This document explains the migration, structure, and usage.

## What Changed

### Before (Manual Queries)
```typescript
// Old way with pg library
const result = await query<Patient>(`SELECT * FROM patients WHERE id = $1`, [id]);
return result.length > 0 ? decryptPatientData(result[0]) : null;
```

### After (Prisma)
```typescript
// New way with Prisma
const patient = await prisma.patient.findUnique({ where: { id } });
return patient ? decryptPatientData(patient as any) : null;
```

## File Structure

```
backend/
├── prisma/
│   ├── schema.prisma          # ✨ Prisma schema definition (models, relations)
│   └── migrations/            # Database migration history (auto-generated)
├── src/
│   ├── db/
│   │   ├── index.ts           # Old: Raw query builders (deprecated)
│   │   ├── migrations.ts       # Old: Manual migrations (deprecated)
│   │   └── prisma.ts          # ✨ New: Prisma client wrapper
│   ├── services/
│   │   ├── users.ts           # Old: Users service
│   │   ├── users-prisma.ts    # ✨ New: Users service with Prisma
│   │   ├── patients.ts        # Old: Patients service
│   │   ├── patients-prisma.ts # ✨ New: Patients service with Prisma
│   │   ├── doctors-prisma.ts  # ✨ New: Doctors service with Prisma
│   │   ├── nurses-prisma.ts   # ✨ New: Nurses service with Prisma
│   │   ├── triage-prisma.ts   # ✨ New: Triage service with Prisma
│   │   ├── consultations-prisma.ts # ✨ New: Consultations service with Prisma
│   │   └── vital-signs-prisma.ts   # ✨ New: Vital signs service with Prisma
│   └── config.ts              # Updated: Includes DATABASE_URL generation
```

## Prisma Schema Models

### 1. **User** Model
Represents system users with roles (ADMIN, DOCTOR, NURSE, PATIENT)
```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  nom       String
  prenom    String
  role      UserRole  # Enum: ADMIN, DOCTOR, NURSE, PATIENT
  
  // Relations to other tables
  patient   Patient?
  doctor    Doctor?
  nurse     Nurse?
}
```

### 2. **Patient** Model
Medical patient data with encrypted sensitive fields
```prisma
model Patient {
  id                String   @id @default(uuid())
  user_id           String?  @unique
  sexe              String
  date_naissance    String   # 🔐 Encrypted
  telephone         String   # 🔐 Encrypted
  adresse           String   # 🔐 Encrypted
  
  // Relations
  user              User?    # Link to user account
  vitalSigns        VitalSigns[]  # Multiple vital measurements
  triages           Triage[]      # Initial assessments
  consultations     Consultation[] # Doctor consultations
}
```

### 3. **Doctor** Model
Healthcare provider information
```prisma
model Doctor {
  id            String   @id @default(uuid())
  user_id       String   @unique
  specialite    String   # CARDIOLOGY, DERMATOLOGY, etc.
  numero_ordre  String?  # Professional order number
  
  // Relations
  user          User     # Link to user account
  triages       Triage[] # Assigned patient assessments
  consultations Consultation[] # Patient consultations
}
```

### 4. **Nurse** Model
Nurse staff information
```prisma
model Nurse {
  id        String   @id @default(uuid())
  user_id   String   @unique
  service   String   # Department/Service name
  
  // Relations
  user       User     # Link to user account
  vitalSigns VitalSigns[] # Recorded measurements
  triages    Triage[] # Created assessments
}
```

### 5. **VitalSigns** Model
Patient vital measurements with encrypted tension (BP)
```prisma
model VitalSigns {
  id              String   @id @default(uuid())
  patient_id      String
  nurse_id        String
  poids           Float    # Weight in kg
  taille          Float    # Height in cm
  temperature     Float    # Temperature in °C
  tension         String   # 🔐 Encrypted BP (format: XX/XX)
  date_mesure     DateTime
  
  // Relations
  patient         Patient  # Patient reference
  nurse           Nurse    # Nurse who recorded it
}
```

### 6. **Triage** Model
Initial patient assessment workflow
```prisma
model Triage {
  id          String    @id @default(uuid())
  patient_id  String
  nurse_id    String
  doctor_id   String?   # Assigned doctor
  motif       String    # Reason for visit
  urgence     Urgence   # NORMAL or URGENCE
  status      TriageStatus # EN_ATTENTE, ASSIGNE, TERMINE
  
  // Relations
  patient     Patient
  nurse       Nurse
  doctor      Doctor?   # Optional doctor assignment
  consultation Consultation? # Linked consultation
}
```

### 7. **Consultation** Model
Doctor-patient consultation records
```prisma
model Consultation {
  id            String   @id @default(uuid())
  patient_id    String
  doctor_id     String
  triage_id     String   @unique
  diagnostic    String   # Doctor's diagnosis
  motif         String   # Reason for consultation
  prescription  String?  # Medications prescribed
  
  // Relations
  patient       Patient
  doctor        Doctor
  triage        Triage   # Linked triage assessment
  prescriptions Prescription[] # Individual medications
}
```

### 8. **Prescription** Model
Individual medication prescriptions
```prisma
model Prescription {
  id              String   @id @default(uuid())
  consultation_id String
  medicament      String   # Drug name
  dosage          String   # Dosage instructions
  duree           String   # Duration
  
  // Relations
  consultation    Consultation
}
```

### 9. **AccessLog** Model (Audit Trail)
Complete audit trail of all system access
```prisma
model AccessLog {
  id        String   @id @default(uuid())
  user_id   String?
  action    String   # USER_LOGIN, PATIENT_CREATED, etc.
  entity    String   # Table name affected
  entity_id String?  # ID of affected record
  ip_address String? # Client IP address
  timestamp DateTime @default(now())
  
  // Relations
  user      User?
}
```

## Key Features of Prisma Integration

### 1. **Type Safety**
All queries are fully typed at compile time:
```typescript
// TypeScript knows all fields and methods
const patient = await prisma.patient.findUnique({ where: { id } });
// ✅ patient is typed as Patient | null
patient?.id        // ✅ TypeScript knows this exists
patient?.invalid   // ❌ TypeScript error - property doesn't exist
```

### 2. **Relations & Includes**
Easily load related data:
```typescript
// Load patient with all related data
const patient = await prisma.patient.findUnique({
  where: { id },
  include: {
    user: true,
    vitalSigns: { take: 10, orderBy: { date_mesure: 'desc' } },
    triages: { take: 5 },
    consultations: { include: { prescriptions: true } }
  }
});
```

### 3. **Transactions**
Ensure data consistency:
```typescript
await prisma.$transaction(async (tx) => {
  const triage = await tx.triage.create({ data: {...} });
  const consultation = await tx.consultation.create({ data: {...} });
  return { triage, consultation };
});
```

### 4. **Aggregations**
Count and aggregate operations:
```typescript
const stats = await prisma.triage.groupBy({
  by: ['urgence'],
  _count: true,
});
// Result: [{ urgence: 'NORMAL', _count: 42 }, { urgence: 'URGENCE', _count: 8 }]
```

### 5. **Pagination**
Built-in skip/take:
```typescript
const patients = await prisma.patient.findMany({
  skip: (page - 1) * 20,
  take: 20,
  orderBy: { created_at: 'desc' },
});
```

## Using Prisma Services

### Example: Creating a Patient
```typescript
import * as patientService from '../services/patients-prisma';

// In your route
const patient = await patientService.createPatient(
  {
    sexe: 'M',
    date_naissance: '1990-05-15',
    telephone: '+33612345678',
    adresse: '123 Rue de Paris',
  },
  userId,
  ipAddress,
);
```

### Example: Querying Patient Data
```typescript
// Get patient with all related data
const fullPatient = await patientService.getPatientWithData(patientId);

console.log(fullPatient);
// {
//   id: 'uuid',
//   sexe: 'M',
//   telephone: '0612345678' (decrypted),
//   vitalSigns: [...],
//   triages: [...],
//   consultations: [...]
// }
```

### Example: Triage Workflow
```typescript
// Create initial triage
const triage = await triageService.createTriage(
  patientId,
  nurseId,
  'Lower back pain',
  'NORMAL',
  ipAddress,
);

// Assign doctor
const assigned = await triageService.assignDoctorToTriage(
  triage.id,
  doctorId,
  ipAddress,
);

// Create consultation
const consultation = await consultationService.createConsultation(
  patientId,
  doctorId,
  triage.id,
  'Lower back pain',
  'Lumbar strain with muscular component',
  null,
  ipAddress,
);
```

## Migration from Old Services to Prisma

### Step 1: Update Route Imports
```typescript
// OLD
import * as patientService from '../services/patients';

// NEW
import * as patientService from '../services/patients-prisma';
```

### Step 2: API Usage is the Same
The Prisma services maintain the same function signatures, so routes don't need to change!

```typescript
// This works with both old and new services
const patient = await patientService.getPatientById(id);
const patients = await patientService.getAllPatients();
const created = await patientService.createPatient(data, userId, ip);
```

## Encryption Handling

Sensitive fields are automatically encrypted/decrypted:

```typescript
// Field is encrypted in database as:
// date_naissance: U2FsdGVkX1... (CryptoJS AES-256 encrypted)

// But returned to application as:
patient.date_naissance // "1990-05-15" (automatically decrypted)
```

**Encrypted fields:**
- `Patient.date_naissance` - Date of birth
- `Patient.telephone` - Phone number  
- `Patient.adresse` - Address
- `VitalSigns.tension` - Blood pressure reading

## Database Operations Cheatsheet

### Create
```typescript
const user = await prisma.user.create({
  data: {
    email: 'doctor@example.com',
    password: hashedPassword,
    nom: 'Dupont',
    prenom: 'Jean',
    role: 'DOCTOR',
  },
});
```

### Read
```typescript
// Single record
const user = await prisma.user.findUnique({ where: { id } });

// Multiple records
const users = await prisma.user.findMany({ where: { role: 'DOCTOR' } });

// With relations
const patient = await prisma.patient.findUnique({
  where: { id },
  include: { user: true, vitalSigns: true },
});
```

### Update
```typescript
const updated = await prisma.user.update({
  where: { id },
  data: { prenom: 'Pierre' },
});
```

### Delete
```typescript
await prisma.user.delete({ where: { id } });
```

### Aggregate
```typescript
const count = await prisma.patient.count();
const total = await prisma.vitalSigns.count({ where: { patient_id } });
```

## Environment Setup

### 1. Install Prisma
```bash
npm install @prisma/client prisma --save-dev
```

### 2. Create .env File
```
DATABASE_URL="postgresql://user:password@localhost:5432/nova_medica?schema=public"
```

### 3. Initialize Prisma (if new project)
```bash
npx prisma init
```

### 4. Run Migrations
```bash
# Apply pending migrations
npx prisma migrate deploy

# Create new migration
npx prisma migrate dev --name add_new_field
```

### 5. Generate Prisma Client
```bash
npx prisma generate
```

## Debugging

### View Database in Prisma Studio
```bash
npx prisma studio
# Opens http://localhost:5555 - Visual database browser
```

### Enable Query Logging
In `src/db/prisma.ts`, queries are logged in development:
```typescript
new PrismaClient({
  log: ['query', 'error', 'warn']
})
```

### Check Generated Schema
```bash
npx prisma db push --skip-generate  # Validate schema
```

## Best Practices

1. **Always use relations for queries**
   ```typescript
   // ✅ Good - Load related data together
   const patient = await prisma.patient.findUnique({
     where: { id },
     include: { user: true, vitalSigns: true },
   });

   // ❌ Bad - Multiple queries (N+1 problem)
   const patient = await prisma.patient.findUnique({ where: { id } });
   const user = await prisma.user.findUnique({ where: { id: patient.user_id } });
   ```

2. **Use transactions for multi-step operations**
   ```typescript
   // ✅ Good - All or nothing
   await prisma.$transaction(async (tx) => {
     await tx.triage.update(...);
     await tx.consultation.create(...);
   });
   ```

3. **Filter at database level**
   ```typescript
   // ✅ Good - Let database do the filtering
   const patients = await prisma.patient.findMany({
     where: { /* filters */ },
   });

   // ❌ Bad - Load everything then filter in app
   const all = await prisma.patient.findMany();
   const filtered = all.filter(...);
   ```

4. **Leverage indexes**
   - Indexes exist on: email, role, patient_id, nurse_id, doctor_id, timestamp, urgence
   - Queries using these fields are optimized

## Common Issues & Solutions

### Issue: "Prisma module not found"
**Solution:**
```bash
npm install @prisma/client
npx prisma generate
```

### Issue: "Type 'any' is not assignable to type 'Patient'"
**Solution:** Use type assertions when needed:
```typescript
decryptPatientData(patient as any) as Patient
```

### Issue: "Foreign key constraint failed"
**Solution:** Ensure parent record exists before creating child:
```typescript
// ✅ Correct - User exists first
const user = await prisma.user.create({...});
const doctor = await prisma.doctor.create({
  data: { user_id: user.id, ... }
});
```

## Next Steps

1. **Update all routes** to use `-prisma` services
2. **Remove old services** (`patients.ts`, `users.ts`, etc.)
3. **Remove old database layer** (`db/index.ts`, `db/migrations.ts`)
4. **Run `npm run typecheck`** to verify all types
5. **Test API endpoints** with updated services

## References

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
- [Database Relations](https://www.prisma.io/docs/concepts/components/prisma-schema/relations)
- [Migrations](https://www.prisma.io/docs/concepts/components/prisma-migrate)
