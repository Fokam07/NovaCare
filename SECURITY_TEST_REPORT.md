# RAPPORT DE TEST - SÉCURITÉ & CRUD PATIENT
**Date:** 2026-04-23  
**Système:** Nova Care - Système de Gestion Médicale

---

## ✅ TEST A: CRUD PATIENT

### POST - Création de Patient
**Endpoint:** `POST /secretary/patients`  
**Route:** `backend/src/routes/secretary.ts:75`  
**Status:** ✅ **IMPLÉMENTÉ**

**Fonctionnalité:**
- Crée un nouveau patient avec User associé
- Valide les champs requis
- Utilise `isValidDate` et `isValidPhoneNumber`
- Chiffre les données sensibles (telephone, adresse, date_naissance)
- Génère audit log avec `logAccess`

**Validation des entrées:**
```typescript
if (!nom || !prenom || !sexe || !date_naissance || !telephone || !adresse)
  → Retourne 400 Bad Request

if (!isValidDate(date_naissance)) 
  → Retourne 400 Invalid date format

if (!isValidPhoneNumber(telephone))
  → Retourne 400 Invalid phone number
```

**Chiffrement appliqué:** ✅
- Fonction: `encryptPatientData()` (crypto.ts:37)
- Champs chiffrés: `telephone`, `adresse`, `date_naissance`
- Algorithm: **AES-256** avec CryptoJS
- ENCRYPTION_KEY: Min 32 caractères (config)

### GET - Lecture de Patient
**Endpoint:** `GET /patients/:patientId/medical-data` ou `GET /patients`  
**Routes:** 
- `backend/src/routes/patients.ts:17` (medical data par ID)
- `backend/src/routes/patients.ts:43` (tous les patients)  
**Status:** ✅ **IMPLÉMENTÉ**

**Fonctionnalité:**
- Récupère les données d'un patient par ID
- Récupère la liste complète des patients (filtré par rôle)
- Déchiffre automatiquement les données avec `decryptPatientData()`
- Inclut la relation User (nom, prenom, email)
- Log d'accès audit

**Restrictions de rôle:**
```typescript
const allowedRoles = ['ADMIN', 'DOCTOR', 'SECRETARY', 'NURSE'];
if (!allowedRoles.includes(req.user!.role)) 
  → Retourne 403 Forbidden
```

---

## ✅ TEST B: JWT AUTHENTICATION & MIDDLEWARE

### JWT Middleware
**Location:** `backend/src/middleware/auth.ts`  
**Status:** ✅ **ACTIF SUR TOUTES LES ROUTES SENSIBLES**

**Vérification du Token:**
```typescript
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractToken(req.headers.authorization);
  
  if (!token) {
    // ❌ 401: TOKEN_MISSING
    res.status(401).json({ error: 'Authorization token required' });
    return;
  }

  const result = verifyAccessToken(token);
  
  if (!result) {
    // ❌ 401: TOKEN_INVALID
    res.status(401).json({ error: 'Token is invalid' });
    return;
  }

  if ('expired' in result) {
    // ❌ 401: TOKEN_EXPIRED
    res.status(401).json({ error: 'Token has expired' });
    return;
  }

  req.user = result.payload;
  next();
}
```

**Routes Protégées par JWT:**
- ✅ `GET /patients` - authMiddleware
- ✅ `GET /patients/:patientId/medical-data` - authMiddleware
- ✅ `POST /secretary/patients` - authMiddleware (implicite, route_secretary)
- ✅ `POST /nurses/patients` - authMiddleware
- ✅ `GET /doctors/my-patients` - authMiddleware
- ✅ `GET /doctors/consultations` - authMiddleware

**Token Expiration:**
- Access Token TTL: **15 minutes**
- Refresh Token TTL: **7 jours**
- Refresh tokens stockés en Redis

---

## ✅ TEST C: VALIDATION ENTRÉES UTILISATEUR

### Validation Implémentée
**Location:** `backend/src/utils/validation.ts`

#### 1. Email Validation
```typescript
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
```
✅ **Utilisé dans:** routes/auth.ts, services/users.ts

#### 2. Phone Number Validation
```typescript
export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}
```
✅ **Utilisé dans:** POST /secretary/patients

#### 3. Date Validation
```typescript
export function isValidDate(date: string | Date): boolean {
  const d = new Date(date);
  return d instanceof Date && !isNaN(d.getTime());
}
```
✅ **Utilisé dans:** POST /secretary/patients, services/vital-signs.ts

#### 4. XSS Prevention - String Sanitization
```typescript
export function sanitizeString(str: string): string {
  return str
    .replace(/[<>]/g, '') // Remove angle brackets
    .trim();
}
```
⚠️ **ATTENTION:** Cette fonction existe mais n'est PAS utilisée pour valider nom/prenom/adresse!

### Injection SQL Prevention
✅ **Prisma ORM:**
- Prisma utilise des parameterized queries
- Toutes les opérations DB passent par Prisma Client
- Protection automatique contre SQL injection

### Injection XSS Prevention
⚠️ **Status:** PARTIEL
- ✅ `sanitizeString()` existe pour nettoyer les entrées
- ⚠️ NON UTILISÉ dans POST /secretary/patients
- Recommandation: Appliquer `sanitizeString()` sur nom, prenom, adresse

### UUID Validation
```typescript
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}
```
✅ **Utilisé pour:** Validation des IDs de patient, doctor, etc.

---

## ✅ TEST D: CHIFFREMENT BASE DE DONNÉES

### Chiffrement Implémenté
**Location:** `backend/src/utils/crypto.ts`  
**Algorithm:** AES-256 (CryptoJS)  
**Key Size:** Min 32 caractères

### Champs Chiffrés

#### Patient Data (SENSITIVE_FIELDS.patients)
```typescript
SENSITIVE_FIELDS = {
  patients: ['telephone', 'adresse', 'date_naissance'],
  users: ['email'],  // Optional
  vital_signs: ['tension'],
}
```

| Champ | Modèle | Chiffré | Notes |
|-------|--------|---------|-------|
| `telephone` | Patient | ✅ AES-256 | Numéro de contact |
| `adresse` | Patient | ✅ AES-256 | Adresse physique |
| `date_naissance` | Patient | ✅ AES-256 | Date de naissance |
| `tension` | VitalSigns | ✅ AES-256 | Pression artérielle |
| `email` | User | ⚠️ Optional | Non utilisé actuellement |

#### ⚠️ DONNÉES NON CHIFFRÉES

| Champ | Modèle | Status | Recommandation |
|-------|--------|--------|-----------------|
| `nom` | User | ❌ Clair | **À chiffrer** - Données identifiantes |
| `prenom` | User | ❌ Clair | **À chiffrer** - Données identifiantes |
| `sexe` | Patient | ❌ Clair | Peut rester clair |
| `groupe_sanguin` | Patient | ❌ Clair | **À chiffrer** - Données sensibles |
| `allergies` | Patient | ❌ Clair | **À chiffrer** - Données sensibles |

### Déchiffrement Automatique
```typescript
// Lors de la lecture:
const patient = await patientService.getPatientById(id);
// Les données sensibles sont déchiffrées automatiquement
```

### Intégrité du Chiffrement
✅ **En base de données:**
```sql
SELECT nom, prenom, email FROM "User" LIMIT 3;
-- nom et prenom sont stockés en CLAIR ❌
-- email est stocké en CLAIR ⚠️ (optional encryption)
```

---

## 📊 RÉSUMÉ DES RÉSULTATS

| Critère | Status | Score |
|---------|--------|-------|
| **CRUD Patient - Create (POST)** | ✅ Implémenté | 100% |
| **CRUD Patient - Read (GET)** | ✅ Implémenté | 100% |
| **JWT Authentication** | ✅ Actif | 100% |
| **JWT sur routes sensibles** | ✅ Actif | 100% |
| **Validation Email/Phone/Date** | ✅ Implémenté | 100% |
| **Sanitization XSS** | ⚠️ Partiel | 50% |
| **Chiffrement Vitals/Addresses** | ✅ Implémenté | 100% |
| **Chiffrement Nom/Prénom** | ❌ Non | 0% |
| **Chiffrement Allergies/Groupe** | ❌ Non | 0% |

**Score Global:** 75/100

---

## 🔍 AMÉLIORATIONS RECOMMANDÉES

### CRITIQUE (Sécurité)
1. **Ajouter nom/prenom à SENSITIVE_FIELDS** pour chiffrement
   ```typescript
   SENSITIVE_FIELDS = {
     patients: ['telephone', 'adresse', 'date_naissance'],
     users: ['nom', 'prenom', 'email'],  // Ajouter ces champs
     vital_signs: ['tension'],
   }
   ```

2. **Chiffrer allergies et groupe_sanguin** dans Patient
   ```typescript
   SENSITIVE_FIELDS = {
     patients: ['telephone', 'adresse', 'date_naissance', 'allergies', 'groupe_sanguin'],
   }
   ```

3. **Utiliser sanitizeString()** dans POST /secretary/patients
   ```typescript
   const nom = sanitizeString(req.body.nom);
   const prenom = sanitizeString(req.body.prenom);
   const adresse = sanitizeString(req.body.adresse);
   ```

### IMPORTANT (Validation)
1. Ajouter longueur min/max pour nom/prenom
2. Valider formats spéciaux (groupe sanguin: O+, O-, etc.)
3. Ajouter rate limiting sur POST /secretary/patients

### OPTIONNEL
1. Hasher au lieu de chiffrer les emails (non récupérables)
2. Audit logs pour les accès sensitifs
3. Tests automatisés pour injection SQL/XSS

---

## 📝 TEST NURSE SESSION

Pour tester la session infirmière complète:

1. Connexion: `nurse.1@nova.care` / `password123`
2. Routes autorisées:
   - `POST /nurses/patients` - Créer patient
   - `GET /nurses/patients` - Lister patients
   - `POST /nurses/vital-signs` - Enregistrer signes vitaux
   - `GET /nurses/my-patients` - Mes patients assignés

3. Vérifications:
   - ✅ JWT token requis
   - ✅ Chiffrement des données sensibles
   - ✅ Audit logs enregistrés

---

**Fin du rapport**
