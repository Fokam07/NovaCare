# 🚀 Prisma Quick Start Guide

## Installation & Setup

### 1. Install Prisma
```bash
npm install @prisma/client prisma
```

### 2. Create .env File
```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/nova_medica?schema=public"
NODE_ENV=development
JWT_SECRET=your-secret-key-at-least-32-chars
ENCRYPTION_KEY=your-encryption-key-32-chars
```

### 3. Generate Prisma Client
```bash
npx prisma generate
```

### 4. Create/Update Database
```bash
# Push schema to database
npx prisma db push

# Or create migrations
npx prisma migrate dev --name init
```

### 5. View Database (Optional)
```bash
npx prisma studio
# Opens interactive database browser at http://localhost:5555
```

## Quick Examples

### Create a Patient
```typescript
import * as patientService from '../services/patients-prisma';

const patient = await patientService.createPatient(
  {
    sexe: 'F',
    date_naissance: '1990-05-15',
    telephone: '+33612345678',
    adresse: '123 Rue de Paris, 75001 Paris',
  },
  userId,
  '192.168.1.1'
);

console.log(patient);
// {
//   id: 'abc123',
//   sexe: 'F',
//   date_naissance: '1990-05-15' (automatically decrypted),
//   telephone: '0612345678' (automatically decrypted),
//   adresse: '123 Rue de Paris, 75001 Paris' (automatically decrypted)
// }
```

### Get Patient with All Data
```typescript
const patient = await patientService.getPatientWithData(patientId);

console.log(patient);
// {
//   id: 'abc123',
//   sexe: 'F',
//   date_naissance: '1990-05-15',
//   telephone: '0612345678',
//   adresse: '123 Rue de Paris, 75001 Paris',
//   user: {
//     id: 'user123',
//     email: 'patient@example.com',
//     nom: 'Dupont',
//     prenom: 'Marie'
//   },
//   vitalSigns: [
//     {
//       id: 'vital1',
//       poids: 65,
//       taille: 170,
//       temperature: 36.5,
//       tension: '120/80',
//       date_mesure: 2026-04-21T10:30:00Z
//     }
//   ],
//   triages: [
//     {
//       id: 'triage1',
//       motif: 'Consultation générale',
//       urgence: 'NORMAL',
//       status: 'EN_ATTENTE'
//     }
//   ],
//   consultations: [
//     {
//       id: 'consult1',
//       diagnostic: 'Bonne santé générale',
//       prescriptions: [
//         {
//           id: 'presc1',
//           medicament: 'Aspirine',
//           dosage: '500mg',
//           duree: '5 jours'
//         }
//       ]
//     }
//   ]
// }
```

### Record Vital Signs
```typescript
import * as vitalService from '../services/vital-signs-prisma';

const vitals = await vitalService.createVitalSigns(
  {
    poids: 70,
    taille: 180,
    temperature: 37.0,
    tension: '120/80',
  },
  patientId,
  nurseId,
  ipAddress
);

console.log(vitals);
// {
//   id: 'vital123',
//   patient_id: 'patient1',
//   nurse_id: 'nurse1',
//   poids: 70,
//   taille: 180,
//   temperature: 37.0,
//   tension: '120/80' (automatically decrypted),
//   date_mesure: 2026-04-21T10:30:00Z
// }
```

### Create Triage (Nurse Workflow)
```typescript
import * as triageService from '../services/triage-prisma';

const triage = await triageService.createTriage(
  patientId,
  nurseId,
  'Lower back pain, started 3 days ago',
  'NORMAL',
  ipAddress
);

console.log(triage);
// {
//   id: 'triage123',
//   patient_id: 'patient1',
//   nurse_id: 'nurse1',
//   doctor_id: null,
//   motif: 'Lower back pain, started 3 days ago',
//   urgence: 'NORMAL',
//   status: 'EN_ATTENTE',
//   created_at: 2026-04-21T10:30:00Z
// }
```

### Assign Doctor to Triage (Admin/Doctor Workflow)
```typescript
const assigned = await triageService.assignDoctorToTriage(
  triageId,
  doctorId,
  ipAddress
);

console.log(assigned.status); // 'ASSIGNE'
```

### Create Consultation (Doctor Workflow)
```typescript
import * as consultationService from '../services/consultations-prisma';

const consultation = await consultationService.createConsultation(
  patientId,
  doctorId,
  triageId,
  'Lower back pain',
  'Lumbar strain with muscular component',
  null,
  ipAddress
);

console.log(consultation);
// {
//   id: 'consult123',
//   patient_id: 'patient1',
//   doctor_id: 'doctor1',
//   triage_id: 'triage123',
//   motif: 'Lower back pain',
//   diagnostic: 'Lumbar strain with muscular component',
//   prescription: '',
//   prescriptions: [],
//   created_at: 2026-04-21T10:45:00Z
// }
```

### Add Prescription to Consultation
```typescript
const prescription = await consultationService.createPrescription(
  consultationId,
  'Ibuprofen',
  '200mg',
  '7 days',
  ipAddress
);

console.log(prescription);
// {
//   id: 'presc123',
//   consultation_id: 'consult123',
//   medicament: 'Ibuprofen',
//   dosage: '200mg',
//   duree: '7 days',
//   created_at: 2026-04-21T10:50:00Z
// }
```

### Get Patient Consultations
```typescript
const consultations = await consultationService.getPatientConsultations(patientId);

console.log(consultations);
// [
//   {
//     id: 'consult1',
//     diagnostic: 'Lumbar strain',
//     prescriptions: [
//       { medicament: 'Ibuprofen', dosage: '200mg', duree: '7 days' },
//       { medicament: 'Muscle Relaxer', dosage: '250mg', duree: '5 days' }
//     ]
//   }
// ]
```

### Get Vital Signs Statistics
```typescript
const stats = await vitalService.getVitalSignsStats(patientId);

console.log(stats);
// {
//   weight_avg: 68.5,
//   weight_max: 72,
//   weight_min: 65,
//   height_avg: 178,
//   height_max: 179,
//   height_min: 176,
//   temp_avg: 36.7,
//   temp_max: 37.2,
//   temp_min: 36.2,
//   latest_date: 2026-04-21T10:30:00Z,
//   count: 12
// }
```

### Check Abnormal Vital Signs
```typescript
const abnormalities = vitalService.checkAbnormalVitals({
  poids: 85,
  taille: 180,
  temperature: 39.0, // Too high!
  tension: '160/110'  // Too high!
});

console.log(abnormalities);
// ['Fever detected', 'High blood pressure']
```

### Get Unassigned Triages (Doctor Assignment)
```typescript
const unassigned = await triageService.getUnassignedTriages();

console.log(unassigned);
// [
//   {
//     id: 'triage1',
//     patient: { nom: 'Dupont', prenom: 'Marie' },
//     motif: 'Lower back pain',
//     urgence: 'NORMAL',
//     status: 'EN_ATTENTE'
//   },
//   {
//     id: 'triage2',
//     patient: { nom: 'Martin', prenom: 'Pierre' },
//     motif: 'Headache with fever',
//     urgence: 'URGENCE', // Urgent case appears first
//     status: 'EN_ATTENTE'
//   }
// ]
```

### Get Doctor Workload
```typescript
const workload = await doctorService.getDoctorWorkload(doctorId);

console.log(workload);
// {
//   doctor_id: 'doctor1',
//   triages_count: 5,
//   consultations_count: 3,
//   total_workload: 8
// }
```

### Get Nurse Workload
```typescript
const workload = await nurseService.getNurseWorkload(nurseId);

console.log(workload);
// {
//   nurse_id: 'nurse1',
//   vital_signs_count: 15,
//   triages_count: 8,
//   total_workload: 23
// }
```

### Get System Statistics (Admin)
```typescript
import * as userService from '../services/users-prisma';
import * as triageService from '../services/triage-prisma';

const stats = {
  users: await userService.countUsersByRole(),
  triages: await triageService.getTriageStats(),
};

console.log(stats);
// {
//   users: { ADMIN: 1, DOCTOR: 5, NURSE: 8, PATIENT: 42 },
//   triages: {
//     total: 150,
//     pending: 12,
//     assigned: 28,
//     completed: 110,
//     urgent: 3
//   }
// }
```

### Search Patients (Nurse/Admin)
```typescript
const results = await patientService.searchPatients('dupont');

console.log(results);
// [
//   {
//     id: 'patient1',
//     user: { nom: 'Dupont', prenom: 'Marie' },
//     date_naissance: '1990-05-15',
//     telephone: '0612345678'
//   },
//   {
//     id: 'patient2',
//     user: { nom: 'Dupont', prenom: 'Jean' },
//     date_naissance: '1985-03-20',
//     telephone: '0698765432'
//   }
// ]
```

### Authentication
```typescript
import * as userService from '../services/users-prisma';

// Register new patient
const newUser = await userService.createUser(
  'patient@example.com',
  'SecurePassword123!',
  'Dupont',
  'Marie',
  'PATIENT',
  ipAddress
);

// Login
const user = await userService.authenticateUser(
  'patient@example.com',
  'SecurePassword123!',
  ipAddress
);

// Change password
await userService.changePassword(
  userId,
  'OldPassword123!',
  'NewPassword456!',
  ipAddress
);
```

### Update Patient Information
```typescript
const updated = await patientService.updatePatient(
  patientId,
  {
    telephone: '+33698765432',
    adresse: '456 Avenue de Lyon, 75002 Paris',
  },
  ipAddress
);
```

## Service Functions Reference

### Users Service
- `createUser()` - Create new user
- `authenticateUser()` - Login user
- `getUserById()` - Get user by ID
- `getUserByEmail()` - Find user by email
- `getAllUsers()` - List all users
- `updateUser()` - Update user info
- `deleteUser()` - Delete user account
- `changePassword()` - Change user password
- `countUsersByRole()` - Get user statistics

### Patients Service
- `createPatient()` - Register patient
- `getPatientById()` - Get patient by ID
- `getPatientByUserId()` - Get patient by user ID
- `getAllPatients()` - List all patients
- `updatePatient()` - Update patient info
- `deletePatient()` - Delete patient
- `searchPatients()` - Search by name/email/phone
- `getPatientWithData()` - Get complete patient profile
- `getPatientCount()` - Count total patients

### Doctors Service
- `createDoctor()` - Register doctor
- `getDoctorById()` - Get doctor by ID
- `getDoctorByUserId()` - Get doctor by user ID
- `getAllDoctors()` - List all doctors
- `getDoctorsBySpecialty()` - Filter by specialty
- `getDoctorWorkload()` - Get doctor's workload
- `getAllDoctorsWorkload()` - Compare all doctors
- `updateDoctor()` - Update doctor info
- `deleteDoctor()` - Delete doctor
- `getDoctorCount()` - Count total doctors

### Nurses Service
- `createNurse()` - Register nurse
- `getNurseById()` - Get nurse by ID
- `getNurseByUserId()` - Get nurse by user ID
- `getAllNurses()` - List all nurses
- `getNursesByService()` - Filter by service
- `getNurseWorkload()` - Get nurse's workload
- `getAllNursesWorkload()` - Compare all nurses
- `getNurseActivities()` - Get nurse's recent activities
- `updateNurse()` - Update nurse info
- `deleteNurse()` - Delete nurse
- `getNurseCount()` - Count total nurses

### Vital Signs Service
- `createVitalSigns()` - Record measurements
- `getVitalSignsById()` - Get specific record
- `getPatientVitalSigns()` - Get patient's history
- `getLatestVitalSigns()` - Get most recent
- `updateVitalSigns()` - Correct measurement
- `getVitalSignsStats()` - Statistical analysis
- `getVitalSignsByDateRange()` - Query by period
- `checkAbnormalVitals()` - Detect abnormalities

### Triage Service
- `createTriage()` - Create assessment
- `getTriageById()` - Get assessment by ID
- `getPatientTriages()` - Get patient's assessments
- `getLatestTriageForPatient()` - Get most recent
- `getUnassignedTriages()` - Get pending assignments
- `getUrgentTriages()` - Get urgent cases
- `getDoctorTriages()` - Get doctor's assigned cases
- `assignDoctorToTriage()` - Assign doctor
- `completeTriageStatus()` - Mark as complete
- `getTriageStats()` - Statistics

### Consultations Service
- `createConsultation()` - Create consultation
- `getConsultationById()` - Get by ID
- `getConsultationWithDetails()` - Get with all relations
- `getPatientConsultations()` - Patient's consultations
- `getDoctorConsultations()` - Doctor's consultations
- `updateConsultation()` - Update diagnosis
- `createPrescription()` - Add medication
- `getConsultationPrescriptions()` - Get medications
- `getPatientPrescriptions()` - Get patient's medications
- `getConsultationStats()` - Statistics

## Common Patterns

### Get Patient's Complete Medical History
```typescript
const fullHistory = await prisma.patient.findUnique({
  where: { id: patientId },
  include: {
    user: true,
    vitalSigns: { orderBy: { date_mesure: 'desc' }, take: 50 },
    triages: { include: { doctor: { include: { user: true } } } },
    consultations: {
      include: {
        doctor: { include: { user: true } },
        prescriptions: true,
      },
    },
  },
});
```

### Get Doctor's Daily Workload
```typescript
const dailyWorkload = await prisma.triage.findMany({
  where: {
    doctor_id: doctorId,
    created_at: {
      gte: new Date(new Date().setHours(0, 0, 0, 0)),
      lt: new Date(new Date().setHours(23, 59, 59, 999)),
    },
  },
  include: { patient: { include: { user: true } } },
});
```

### Get Urgent Cases Across All Doctors
```typescript
const urgentCases = await prisma.triage.findMany({
  where: { urgence: 'URGENCE', status: 'EN_ATTENTE' },
  include: {
    patient: { include: { user: true } },
    doctor: { include: { user: true } },
  },
  orderBy: { created_at: 'asc' },
});
```

## Troubleshooting

### Problem: Type mismatch when using decrypted data
**Solution:**
```typescript
const patient = decryptPatientData(raw as any) as Patient;
```

### Problem: Prisma client not found
**Solution:**
```bash
npm install @prisma/client
npx prisma generate
```

### Problem: Database connection refused
**Solution:**
1. Check `DATABASE_URL` in `.env`
2. Verify PostgreSQL is running
3. Verify credentials and port

### Problem: Migrations failed
**Solution:**
```bash
# Reset (WARNING: deletes all data)
npx prisma migrate reset

# Or revert to previous
npx prisma migrate resolve --rolled-back migration_name
```

## Performance Tips

1. **Use `include` for related data** instead of multiple queries
2. **Add `.take()` to limit results** for large result sets
3. **Use `orderBy` at database level** not in application
4. **Leverage indexes** on frequently queried fields
5. **Use `.select()` to get only needed fields**

Example of optimized query:
```typescript
const patients = await prisma.patient.findMany({
  where: { /* filters */ },
  select: {
    id: true,
    sexe: true,
    user: { select: { nom: true, prenom: true } },
  },
  take: 20,
  skip: (page - 1) * 20,
  orderBy: { created_at: 'desc' },
});
```

## Next Steps

1. Import and use Prisma services in your routes
2. Replace old service imports
3. Run `npm run typecheck` to verify types
4. Test API endpoints
5. Deploy with confidence!

---

**Need help?** Check `PRISMA_INTEGRATION.md` for detailed documentation.
