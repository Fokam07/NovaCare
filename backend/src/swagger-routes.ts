/**
 * @swagger
 * tags:
 *   - name: Authentication
 *     description: User registration, login, and authentication
 *   - name: Secretary
 *     description: Secretary operations - patient intake, doctor assignment, triage creation, waiting list
 *   - name: Nurses
 *     description: Nurse operations - vital signs recording, patient follow-up
 *   - name: Doctors
 *     description: Doctor operations - consultations, triages, prescriptions
 *   - name: Patients
 *     description: Patient operations - profile, medical data, consultations
 *   - name: Consultations
 *     description: Consultation management - start, end, prescriptions
 *   - name: Admin
 *     description: Administration - user management, access logs, security
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Register a new user
 *     description: Create a new user account. Patients can register themselves.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom, prenom, email, password]
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [PATIENT]
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already in use
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Login user
 *     description: Authenticate user with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Refresh access token
 *     description: Get a new access token using refresh token from cookie
 *     responses:
 *       200:
 *         description: Token refreshed
 *       401:
 *         description: Invalid or missing refresh token
 */

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Logout user
 *     description: Logout and revoke refresh token
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 */

/**
 * @swagger
 * /auth/verify:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Verify token
 *     description: Verify if current token is valid
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token is valid
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Change password
 *     description: Change user password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [oldPassword, newPassword]
 *             properties:
 *               oldPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       401:
 *         description: Current password is incorrect
 */

/**
 * @swagger
 * /secretary/patients:
 *   post:
 *     tags:
 *       - Secretary
 *     summary: Create new patient and user account
 *     description: Secretary creates a new patient with auto-generated user account and temporary password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom, prenom, email, sexe, date_naissance, telephone, adresse]
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               sexe:
 *                 type: string
 *                 enum: [M, F]
 *               date_naissance:
 *                 type: string
 *                 format: date
 *               telephone:
 *                 type: string
 *               adresse:
 *                 type: string
 *     responses:
 *       201:
 *         description: Patient created with temporary password
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already in use
 *   get:
 *     tags:
 *       - Secretary
 *     summary: Get all patients created by secretary
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of patients
 */

/**
 * @swagger
 * /secretary/doctors/available:
 *   get:
 *     tags:
 *       - Secretary
 *     summary: Get available doctors
 *     description: Get list of available doctors, optionally filtered by specialty
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: specialite
 *         schema:
 *           type: string
 *         description: Filter by medical specialty
 *     responses:
 *       200:
 *         description: Available doctors list
 */

/**
 * @swagger
 * /secretary/patients/{patientId}/assign-doctor:
 *   post:
 *     tags:
 *       - Secretary
 *     summary: Assign doctor to patient
 *     description: Assign an available doctor to a patient or add to waiting list if unavailable
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctor_id]
 *             properties:
 *               doctor_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Doctor assigned successfully
 *       404:
 *         description: Patient or doctor not found
 */

/**
 * @swagger
 * /secretary/patients/waiting-list:
 *   get:
 *     tags:
 *       - Secretary
 *     summary: Get waiting list
 *     description: Retrieve all patients waiting for doctor assignment
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Waiting list
 */

/**
 * @swagger
 * /secretary/patients/{patientId}/assign-from-waiting:
 *   post:
 *     tags:
 *       - Secretary
 *     summary: Assign from waiting list
 *     description: Auto-assign a waiting patient to an available doctor
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctor_id]
 *             properties:
 *               doctor_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patient assigned from waiting list
 *       404:
 *         description: Patient or doctor not found
 */

/**
 * @swagger
 * /secretary/patients/{patientId}/triage:
 *   post:
 *     tags:
 *       - Secretary
 *     summary: Create patient triage
 *     description: Secretary creates initial patient triage with reason and urgency level
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [motif, urgence]
 *             properties:
 *               motif:
 *                 type: string
 *                 description: Reason for visit
 *               urgence:
 *                 type: string
 *                 enum: [NORMAL, URGENT, TRES_URGENT]
 *     responses:
 *       201:
 *         description: Triage created successfully
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Patient not found or not assigned to doctor
 *   get:
 *     tags:
 *       - Secretary
 *     summary: Get patient triage
 *     description: Retrieve triage information for a patient
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Triage information with assigned doctor details
 *       404:
 *         description: Patient or triage not found
 */


/**
 * @swagger
 * /nurses/profile:
 *   get:
 *     tags:
 *       - Nurses
 *     summary: Get nurse profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 *       404:
 *         description: Nurse not found
 */

/**
 * @swagger
 * /nurses/workload:
 *   get:
 *     tags:
 *       - Nurses
 *     summary: Get nurse workload
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Workload retrieved
 */

/**
 * @swagger
 * /nurses/patients:
 *   post:
 *     tags:
 *       - Nurses
 *     summary: Create new patient
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sexe, date_naissance, telephone, adresse]
 *             properties:
 *               sexe:
 *                 type: string
 *                 enum: [M, F]
 *               date_naissance:
 *                 type: string
 *                 format: date
 *               telephone:
 *                 type: string
 *               adresse:
 *                 type: string
 *     responses:
 *       201:
 *         description: Patient created
 *       400:
 *         description: Invalid input
 *   get:
 *     tags:
 *       - Nurses
 *     summary: Get all patients
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Patients list
 */

/**
 * @swagger
 * /nurses/patients/{id}:
 *   get:
 *     tags:
 *       - Nurses
 *     summary: Get patient by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Patient data
 *       404:
 *         description: Patient not found
 *   put:
 *     tags:
 *       - Nurses
 *     summary: Update patient
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sexe:
 *                 type: string
 *               date_naissance:
 *                 type: string
 *               telephone:
 *                 type: string
 *               adresse:
 *                 type: string
 *     responses:
 *       200:
 *         description: Patient updated
 *       404:
 *         description: Patient not found
 */

/**
 * @swagger
 * /nurses/vital-signs:
 *   post:
 *     tags:
 *       - Nurses
 *     summary: Record vital signs
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patient_id, poids, taille, temperature, tension]
 *             properties:
 *               patient_id:
 *                 type: string
 *               poids:
 *                 type: number
 *               taille:
 *                 type: number
 *               temperature:
 *                 type: number
 *               tension:
 *                 type: string
 *     responses:
 *       201:
 *         description: Vital signs recorded
 */

/**
 * @swagger
 * /nurses/vital-signs/patient/{patientId}:
 *   get:
 *     tags:
 *       - Nurses
 *     summary: Get patient vital signs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vital signs history
 */

/**
 * @swagger
 * /doctors/available:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get available doctors
 *     parameters:
 *       - in: query
 *         name: speciality
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Available doctors list
 */

/**
 * @swagger
 * /doctors/profile:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get doctor profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Doctor profile
 */

/**
 * @swagger
 * /doctors/workload:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get doctor workload
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Workload data
 */

/**
 * @swagger
 * /doctors/triages:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get doctor's triages
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Triages list
 */

/**
 * @swagger
 * /doctors/triages/{triageId}:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get triage details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: triageId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Triage details
 */

/**
 * @swagger
 * /doctors/patients/{patientId}/vital-signs:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get patient vital signs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vital signs data
 */

/**
 * @swagger
 * /doctors/consultations:
 *   post:
 *     tags:
 *       - Doctors
 *     summary: Create consultation
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patient_id, triage_id, diagnostic]
 *             properties:
 *               patient_id:
 *                 type: string
 *               triage_id:
 *                 type: string
 *               motif:
 *                 type: string
 *               diagnostic:
 *                 type: string
 *               prescription:
 *                 type: string
 *     responses:
 *       201:
 *         description: Consultation created
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get doctor's consultations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Consultations list
 */

/**
 * @swagger
 * /doctors/consultations/{consultationId}:
 *   get:
 *     tags:
 *       - Doctors
 *     summary: Get consultation details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Consultation details
 *   put:
 *     tags:
 *       - Doctors
 *     summary: Update consultation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               motif:
 *                 type: string
 *               diagnostic:
 *                 type: string
 *               prescription:
 *                 type: string
 *     responses:
 *       200:
 *         description: Consultation updated
 */

/**
 * @swagger
 * /doctors/consultations/{consultationId}/prescriptions:
 *   post:
 *     tags:
 *       - Doctors
 *     summary: Add prescription
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [medicament, dosage, duree]
 *             properties:
 *               medicament:
 *                 type: string
 *               dosage:
 *                 type: string
 *               duree:
 *                 type: string
 *     responses:
 *       201:
 *         description: Prescription added
 */

/**
 * @swagger
 * /patients/profile:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get patient profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Patient profile
 */

/**
 * @swagger
 * /patients/vital-signs:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get my vital signs
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vital signs data
 */

/**
 * @swagger
 * /patients/vital-signs/stats:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get vital signs statistics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vital signs statistics
 */

/**
 * @swagger
 * /patients/consultations:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get my consultations
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Consultations list
 */

/**
 * @swagger
 * /patients/consultations/{consultationId}:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get consultation details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Consultation details
 */

/**
 * @swagger
 * /patients/prescriptions:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get my prescriptions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Prescriptions list
 */

/**
 * @swagger
 * /patients/triages:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get my triages
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Triages list
 */

/**
 * @swagger
 * /patients/medical-data:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get complete medical data
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Complete medical data
 */

/**
 * @swagger
 * /consultations/start:
 *   post:
 *     tags:
 *       - Consultations
 *     summary: Start consultation
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [doctor_id, patient_id, triage_id, motif]
 *             properties:
 *               doctor_id:
 *                 type: string
 *               patient_id:
 *                 type: string
 *               triage_id:
 *                 type: string
 *               motif:
 *                 type: string
 *     responses:
 *       201:
 *         description: Consultation started
 */

/**
 * @swagger
 * /consultations/end:
 *   post:
 *     tags:
 *       - Consultations
 *     summary: End consultation
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [consultation_id, diagnostic]
 *             properties:
 *               consultation_id:
 *                 type: string
 *               diagnostic:
 *                 type: string
 *     responses:
 *       200:
 *         description: Consultation ended
 */

/**
 * @swagger
 * /consultations/{id}:
 *   get:
 *     tags:
 *       - Consultations
 *     summary: Get consultation by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Consultation details
 *       404:
 *         description: Consultation not found
 */

/**
 * @swagger
 * /consultations/patient/{patientId}:
 *   get:
 *     tags:
 *       - Consultations
 *     summary: Get patient consultations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Consultations list
 */

/**
 * @swagger
 * /consultations/doctor/{doctorId}:
 *   get:
 *     tags:
 *       - Consultations
 *     summary: Get doctor consultations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Consultations list
 */

/**
 * @swagger
 * /consultations/{consultationId}/prescriptions:
 *   post:
 *     tags:
 *       - Consultations
 *     summary: Add prescription to consultation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [medicament, dosage, duree]
 *             properties:
 *               medicament:
 *                 type: string
 *               dosage:
 *                 type: string
 *               duree:
 *                 type: string
 *     responses:
 *       201:
 *         description: Prescription added
 *   get:
 *     tags:
 *       - Consultations
 *     summary: Get consultation prescriptions
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: consultationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Prescriptions list
 */

/**
 * @swagger
 * /admin/users:
 *   post:
 *     tags:
 *       - Admin
 *     summary: Create new user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom, prenom, email, password, role]
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [ADMIN, DOCTOR, NURSE, PATIENT]
 *     responses:
 *       201:
 *         description: User created
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get all users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users list
 */

/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get user by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User data
 *       404:
 *         description: User not found
 *   put:
 *     tags:
 *       - Admin
 *     summary: Update user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *               prenom:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated
 *   delete:
 *     tags:
 *       - Admin
 *     summary: Delete user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 */

/**
 * @swagger
 * /admin/users/role/{role}:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get users by role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ADMIN, DOCTOR, NURSE, PATIENT]
 *     responses:
 *       200:
 *         description: Users list
 */

/**
 * @swagger
 * /admin/access-logs:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get access logs
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 1000
 *     responses:
 *       200:
 *         description: Access logs
 */

/**
 * @swagger
 * /admin/access-logs/user/{userId}:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get user access history
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *     responses:
 *       200:
 *         description: Access history
 */

/**
 * @swagger
 * /admin/suspicious-activity:
 *   get:
 *     tags:
 *       - Admin
 *     summary: Get suspicious activity
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: hours
 *         schema:
 *           type: integer
 *           default: 1
 *     responses:
 *       200:
 *         description: Suspicious activity list
 */
