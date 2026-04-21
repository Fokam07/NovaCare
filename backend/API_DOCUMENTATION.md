# Nova Médica - Backend API Documentation

## 🏥 Overview

Nova Médica is a comprehensive medical management system with:
- **Role-Based Access Control (RBAC)** for 4 user types: Admin, Doctor, Nurse, Patient
- **Secure Authentication** using JWT and bcrypt
- **AES-256 Encryption** for sensitive medical data
- **Complete Audit Trail** and access logging
- **IDOR Protection** and comprehensive security features

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Install Dependencies**
```bash
cd backend
npm install
```

2. **Configure Environment**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. **Start Backend**
```bash
npm run dev
```

The backend will start on `http://localhost:3000`

## 📚 API Endpoints

### Authentication (`/api/v1/auth`)
- `POST /register` - Register new patient account
- `POST /login` - Login with email/password
- `POST /verify` - Verify JWT token validity
- `POST /change-password` - Change user password
- `POST /logout` - Logout (client-side handled)

### Nurse Routes (`/api/v1/nurses`)
- `GET /profile` - Get nurse profile
- `GET /workload` - Get nurse workload
- `POST /patients` - Create new patient
- `GET /patients` - Get all patients
- `GET /patients/:id` - Get patient details
- `PUT /patients/:id` - Update patient info
- `POST /vital-signs` - Record vital signs
- `GET /vital-signs/patient/:patientId` - Get patient vital signs
- `POST /triage` - Create triage record
- `GET /triage/patient/:patientId` - Get patient triages

### Doctor Routes (`/api/v1/doctors`)
- `GET /profile` - Get doctor profile
- `GET /workload` - Get doctor workload
- `GET /triages` - Get assigned triages
- `GET /triages/:triageId` - Get triage details
- `GET /patients/:patientId/vital-signs` - View patient vitals
- `POST /consultations` - Create consultation
- `GET /consultations` - Get doctor's consultations
- `GET /consultations/:consultationId` - Get consultation details
- `PUT /consultations/:consultationId` - Update consultation
- `POST /consultations/:consultationId/prescriptions` - Add prescription

### Patient Routes (`/api/v1/patients`)
- `GET /profile` - Get my profile
- `GET /vital-signs` - Get my vital signs
- `GET /vital-signs/stats` - Get vital signs statistics
- `GET /consultations` - Get my consultations
- `GET /consultations/:consultationId` - Get consultation details
- `GET /prescriptions` - Get my prescriptions
- `GET /triages` - Get my triages
- `GET /medical-data` - Get all my medical data

### Admin Routes (`/api/v1/admin`)
- `POST /users` - Create new user (doctor/nurse/admin)
- `GET /users` - Get all users
- `GET /users/:id` - Get user details
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `GET /users/role/:role` - Get users by role
- `GET /statistics` - Get system statistics
- `GET /access-logs` - Get access logs
- `GET /access-logs/user/:userId` - Get user access history
- `GET /suspicious-activity` - Get suspicious activity
- `GET /doctors/workload` - Get doctor workload stats
- `GET /nurses/workload` - Get nurse workload stats
- `GET /health` - System health check

## 🔐 Authentication

All endpoints (except `/auth/register` and `/auth/login`) require JWT authentication.

**Include in request header:**
```
Authorization: Bearer <your_jwt_token>
```

### Login Response
```json
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@example.com",
    "role": "DOCTOR"
  }
}
```

## 👥 User Roles & Permissions

### PATIENT
- View own profile, consultations, prescriptions, vital signs
- Cannot create/modify medical records
- Only accesses own data (IDOR protected)

### NURSE
- Create and manage patients
- Record vital signs
- Create triage records
- Cannot diagnose or prescribe
- Specialized access to assigned patients

### DOCTOR
- View assigned patients
- Create consultations
- Add diagnoses and prescriptions
- View patient vital signs
- Cannot create patients or triage

### ADMIN
- Manage all users (create/edit/delete)
- View system statistics and access logs
- Monitor suspicious activity
- Manage system configuration
- Full audit trail access

## 🔒 Security Features

### Data Protection
- **AES-256 Encryption** for sensitive fields (phone, address, medical data)
- **bcrypt** password hashing with 12 salt rounds
- **JWT** with HS256 algorithm, 24-hour expiration

### Access Control
- **RBAC** based on user roles with granular permissions
- **IDOR Protection** - users can only access their own/assigned data
- **Rate Limiting** - 100 requests per minute per IP
- **CORS** enabled for frontend origin only

### Audit & Monitoring
- Complete access logs for all actions
- Suspicious activity detection
- User access history
- Timestamp and IP tracking for all operations

### Security Headers
- Content Security Policy (CSP)
- X-Frame-Options (Clickjacking protection)
- X-Content-Type-Options (MIME type sniffing)
- Strict-Transport-Security (HSTS)
- Referrer-Policy

## 🗄️ Database Schema

### Main Tables
- `users` - User accounts with encrypted passwords
- `patients` - Patient records with encrypted personal data
- `doctors` - Doctor profiles with specialization
- `nurses` - Nurse profiles with service assignment
- `vital_signs` - Patient vital measurements (encrypted)
- `triage` - Initial assessment records
- `consultations` - Doctor consultations
- `prescriptions` - Medication prescriptions
- `access_logs` - Audit trail of all actions

## 📊 Workflow

### Patient Registration & Care Flow

1. **Patient Registration**
   ```
   Patient → /auth/register → Create account
   ```

2. **Nurse Assessment**
   ```
   Nurse → Create Patient → Record Vital Signs → Create Triage
   ```

3. **Doctor Assignment**
   ```
   System → Assign Doctor (by specialty) → Create Consultation
   ```

4. **Diagnosis & Treatment**
   ```
   Doctor → View Patient Data → Add Diagnosis → Add Prescriptions
   ```

5. **Patient Follow-up**
   ```
   Patient → View Consultations → Check Prescriptions → Monitor Vitals
   ```

## 🧪 Example API Calls

### Register Patient
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Dupont",
    "prenom": "Marie",
    "email": "marie.dupont@example.com",
    "password": "SecureP@ss123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "marie.dupont@example.com",
    "password": "SecureP@ss123"
  }'
```

### Create Patient (Nurse)
```bash
curl -X POST http://localhost:3000/api/v1/nurses/patients \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "sexe": "F",
    "date_naissance": "1990-05-15",
    "telephone": "0123456789",
    "adresse": "123 Rue de Paris"
  }'
```

### Record Vital Signs (Nurse)
```bash
curl -X POST http://localhost:3000/api/v1/nurses/vital-signs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "patient_id": "uuid",
    "poids": 72.5,
    "taille": 175,
    "temperature": 37.2,
    "tension": "120/80"
  }'
```

### Create Consultation (Doctor)
```bash
curl -X POST http://localhost:3000/api/v1/doctors/consultations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "patient_id": "uuid",
    "triage_id": "uuid",
    "motif": "Suivi cardiaque",
    "diagnostic": "Hypertension légère",
    "prescription": "Traitement recommandé"
  }'
```

## 🛠️ Development

### Available Scripts
```bash
npm run dev      # Start development server with hot reload
npm run build    # Build TypeScript
npm start        # Run production build
npm run typecheck # Type check without emitting
```

### Database Management

**Migrations** run automatically on startup. To manually reset:
```typescript
import { runMigrations } from './db/migrations';
await runMigrations();
```

## 📋 Error Handling

All errors follow a consistent format:
```json
{
  "error": "Error description",
  "details": "Additional information if available"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

## 🔄 Integration with Frontend

Frontend should:
1. Store JWT token in localStorage/secure storage
2. Include token in `Authorization` header for all requests
3. Handle 401 responses by redirecting to login
4. Respect CORS restrictions

## 📞 Support

For issues or questions, check the logs:
```bash
# Frontend development logs are in console
# Backend logs are printed to stdout
```

## 📄 License

Proprietary - Nova Médica System
