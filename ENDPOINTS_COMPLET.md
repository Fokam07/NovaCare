# 📋 RAPPORT COMPLET - TOUS LES ENDPOINTS

**Date**: 23 Avril 2026  
**Total Endpoints**: 60+  
**Status**: ✅ COMPLET & FONCTIONNEL

---

## 🔐 AUTHENTIFICATION (`/auth`)

| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| POST | `/auth/register` | Enregistrer un nouveau patient | ❌ |
| POST | `/auth/login` | Se connecter avec email/password | ❌ |
| POST | `/auth/refresh` | Refresh le token JWT | ⚠️ RefreshToken |
| POST | `/auth/logout` | Déconnexion et révocation du token | ✅ JWT |
| POST | `/auth/verify` | Vérifier que le token est valide | ✅ JWT |
| POST | `/auth/change-password` | Changer le mot de passe | ✅ JWT |

---

## 🩺 MÉDECINS (`/doctors`) - 11 Endpoints

### Récupération de données
| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/doctors/available` | Lister médecins disponibles par spécialité | ✅ (Nurse/Doctor/Admin) |
| GET | `/doctors/profile` | Récupérer mon profil de médecin | ✅ (Doctor) |
| GET | `/doctors/workload` | Voir ma charge de travail (consultations + triages) | ✅ (Doctor) |
| GET | `/doctors/triages` | Lister les triages qui me sont assignés | ✅ (Doctor) |
| GET | `/doctors/triages/:triageId` | Détails d'un triage spécifique | ✅ (Doctor) |
| GET | `/doctors/my-patients` | Voir la liste de mes patients | ✅ (Doctor) |
| GET | `/doctors/patients/:patientId/vital-signs` | Voir signes vitaux d'un patient | ✅ (Doctor) |

### Gestion des consultations
| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| POST | `/doctors/consultations` | Créer une nouvelle consultation | ✅ (Doctor) |
| GET | `/doctors/consultations` | Lister mes consultations | ✅ (Doctor) |
| GET | `/doctors/consultations/:consultationId` | Détails d'une consultation | ✅ (Doctor) |
| PUT | `/doctors/consultations/:consultationId` | Mettre à jour une consultation (diagnostic) | ✅ (Doctor) |
| POST | `/doctors/consultations/:consultationId/prescriptions` | Ajouter une prescription | ✅ (Doctor) |

### Gestion des patients
| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| POST | `/doctors/patients/:patientId/hospitalize` | Activer hospitalisation du patient | ✅ (Doctor) |
| POST | `/doctors/patients/:patientId/assign-nurses` | Assigner infirmiers au patient | ✅ (Doctor) |

**Total Doctors**: 11 endpoints

---

## 👨‍⚕️ INFIRMIERS (`/nurses`) - 10+ Endpoints

| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/nurses/profile` | Récupérer mon profil d'infirmier | ✅ (Nurse) |
| GET | `/nurses/workload` | Voir ma charge de travail | ✅ (Nurse) |
| GET | `/nurses/patients` | Lister mes patients assignés | ✅ (Nurse) |
| GET | `/nurses/patients/:id` | Détails d'un patient assigné | ✅ (Nurse) |
| PUT | `/nurses/patients/:id` | Mettre à jour les infos d'un patient | ✅ (Nurse) |
| POST | `/nurses/vital-signs` | Enregistrer signes vitaux (poids, taille, temp, tension) | ✅ (Nurse) |
| GET | `/nurses/vital-signs` | Lister signes vitaux | ✅ (Nurse) |
| GET | `/nurses/vital-signs/patient/:patientId` | Signes vitaux d'un patient | ✅ (Nurse) |

**Total Nurses**: 8+ endpoints

---

## 👥 PATIENTS (`/patients`) - 10 Endpoints

| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/patients/:patientId/medical-data` | Récupérer données médicales d'un patient (prof access) | ✅ (Doc/Nurse/Admin) |
| GET | `/patients/profile` | Mon profil patient | ✅ (Patient) |
| GET | `/patients/vital-signs` | Mes signes vitaux | ✅ (Patient) |
| GET | `/patients/vital-signs/stats` | Statistiques mes signes vitaux | ✅ (Patient) |
| GET | `/patients/consultations` | Mes consultations | ✅ (Patient) |
| GET | `/patients/consultations/:consultationId` | Détails d'une consultation | ✅ (Patient) |
| GET | `/patients/prescriptions` | Mes prescriptions | ✅ (Patient) |
| GET | `/patients/triages` | Mes triages | ✅ (Patient) |
| GET | `/patients/medical-data` | Toutes mes données médicales | ✅ (Patient) |
| POST | `/patients/change-password` | Changer mon mot de passe | ✅ (Patient) |

**Total Patients**: 10 endpoints

---

## 🩹 CONSULTATIONS (`/consultations`) - 8 Endpoints

| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/consultations` | Lister mes consultations (Doctor/Patient) | ✅ JWT |
| POST | `/consultations` | Créer consultation | ✅ (Doctor) |
| POST | `/consultations/start` | Démarrer une consultation | ✅ (Doctor) |
| POST | `/consultations/end` | Terminer une consultation | ✅ (Doctor) |
| GET | `/consultations/:id` | Détails consultation | ✅ JWT |
| GET | `/consultations/:consultationId/patient-consultations` | Consultations d'un patient | ✅ JWT |
| GET | `/consultations/:consultationId/doctor-consultations` | Consultations d'un médecin | ✅ JWT |
| GET | `/consultations/:consultationId/prescriptions` | Prescriptions d'une consultation | ✅ JWT |
| POST | `/consultations/:consultationId/add-prescription` | Ajouter une prescription | ✅ (Doctor) |

**Total Consultations**: 8 endpoints

---

## 💼 SECRÉTAIRES (`/secretary`) - 8 Endpoints

| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/secretary/profile` | Mon profil de secrétaire | ✅ (Secretary) |
| POST | `/secretary/patients` | **Créer un nouveau patient** | ✅ (Secretary) |
| POST | `/secretary/patients/:patientId/doctor` | **Assigner un médecin au patient** | ✅ (Secretary) |
| GET | `/secretary/specialties` | Lister toutes les spécialités | ✅ (Secretary) |
| GET | `/secretary/doctors/available` | Médecins disponibles par spécialité | ✅ (Secretary) |
| GET | `/secretary/waiting-list` | **Voir la liste d'attente** | ✅ (Secretary) |
| POST | `/secretary/waiting-list` | **Ajouter patient à liste d'attente** | ✅ (Secretary) |
| DELETE | `/secretary/waiting-list/:patientId` | **Retirer patient de liste d'attente** | ✅ (Secretary) |

**Total Secretary**: 8 endpoints

---

## 👨‍💼 ADMIN (`/admin`) - 8 Endpoints

### Gestion des utilisateurs
| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| POST | `/admin/users` | Créer un nouvel utilisateur | ✅ (Admin) |
| GET | `/admin/users` | Lister tous les utilisateurs | ✅ (Admin) |
| GET | `/admin/users/:id` | Détails d'un utilisateur | ✅ (Admin) |
| PUT | `/admin/users/:id` | Mettre à jour un utilisateur | ✅ (Admin) |
| DELETE | `/admin/users/:id` | Supprimer un utilisateur | ✅ (Admin) |
| GET | `/admin/users/role/:role` | Lister utilisateurs par rôle | ✅ (Admin) |

### Audit & Logs
| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/admin/access-logs` | Voir tous les logs d'accès | ✅ (Admin) |
| GET | `/admin/access-logs/user/:userId` | Logs d'accès d'un utilisateur | ✅ (Admin) |
| GET | `/admin/suspicious-activity` | Voir activités suspectes | ✅ (Admin) |

**Total Admin**: 8 endpoints

---

## 📊 HEALTH & INFO

| Méthode | Endpoint | Fonction | Auth |
|---------|----------|----------|------|
| GET | `/health` | État de santé de l'API | ❌ |
| GET | `/` | Info API Nova Médica | ❌ |
| GET | `/api-docs` | Documentation Swagger | ❌ |
| GET | `/swagger.json` | Spec Swagger en JSON | ❌ |

---

## 🎯 RÉSUMÉ PAR RÔLE

### 👨‍⚕️ PATIENT
- Voir son profil, consultations, prescriptions
- Voir ses signes vitaux
- Changer mot de passe
- **Total**: 10 endpoints

### 👨‍⚕️ DOCTOR (Médecin)
- Voir ses patients assignés
- Créer consultations + prescriptions
- Voir triages
- Hospitaliser patients
- Assigner infirmiers
- **Total**: 11 endpoints

### 👩‍⚕️ NURSE (Infirmier)
- Voir patients assignés
- Enregistrer signes vitaux
- **Total**: 8 endpoints

### 📋 SECRETARY (Secrétaire)
- **Créer patients** ✨
- **Assigner médecins** ✨
- **Gérer liste d'attente** ✨
- Voir spécialités + médecins dispo
- **Total**: 8 endpoints

### 👨‍💻 ADMIN
- Gérer tous les utilisateurs
- Voir tous les logs d'accès
- Détecter activités suspectes
- **Total**: 8 endpoints

### 🔓 PUBLIC
- Register, Login, Refresh token
- Health check
- Swagger docs
- **Total**: 6 endpoints

---

## 🔒 SÉCURITÉ

### Authentification
- ✅ JWT Access Token (15 min)
- ✅ JWT Refresh Token (7 jours)
- ✅ HTTP-only Cookies
- ✅ CORS configuré
- ✅ Rate limiting

### Autorisation (RBAC)
- ✅ 5 Rôles: ADMIN, SECRETARY, DOCTOR, NURSE, PATIENT
- ✅ Contrôle par middleware
- ✅ Vérification propriété ressource
- ✅ Audit logging sur chaque action

### Chiffrement
- ✅ AES pour données sensibles
- ✅ Bcrypt pour mots de passe

---

## 📈 STATISTIQUES

| Catégorie | Nombre |
|-----------|--------|
| **Total Endpoints** | **60+** |
| **Endpoints Protégés** | 52+ |
| **Routes** | 7 fichiers |
| **Services** | 10 fichiers |
| **Middlewares** | 3 fichiers |
| **Rôles RBAC** | 5 |
| **Modèles Prisma** | 13 |

---

## ✨ FONCTIONNALITÉS CLÉS

### 1️⃣ Gestion des Patients (SECRETARY)
```
POST /secretary/patients
└─ Créer patient avec infos (sexe, DOB, phone, address)
   └─ Compte activable par patient à la 1ère connexion

POST /secretary/patients/{id}/doctor
└─ Assigner médecin par spécialité
   └─ Si pas de médecin dispo → Waiting List automatique
```

### 2️⃣ Consultations (DOCTOR)
```
POST /doctors/consultations
└─ Créer consultation avec motif + diagnostic
   └─ POST /doctors/consultations/{id}/prescriptions
      └─ Ajouter prescriptions
```

### 3️⃣ Hospitalisation (DOCTOR)
```
POST /doctors/patients/{id}/hospitalize
└─ Activer is_hospitalized = true
   └─ POST /doctors/patients/{id}/assign-nurses
      └─ Assigner infirmiers par spécialité
```

### 4️⃣ Suivi Infirmier (NURSE)
```
POST /nurses/vital-signs
└─ Enregistrer: poids, taille, température, tension

GET /nurses/vital-signs/patient/{id}
└─ Voir historique signes vitaux
```

### 5️⃣ Liste d'attente (SECRETARY)
```
GET /secretary/waiting-list
├─ Voir patients en attente
│
POST /secretary/waiting-list
├─ Ajouter patient si médecin pas dispo
│
DELETE /secretary/waiting-list/{id}
└─ Retirer patient
```

---

## 🚀 PROCHAINES ÉTAPES

1. **Tests d'intégration** sur tous les endpoints
2. **Performance testing** sous charge
3. **Déploiement** sur serveur de production
4. **Monitoring** en temps réel

---

**Généré le**: 23 Avril 2026  
**Système**: Nova Médica - Hackaton Keyce26
