# 📋 Système de Gestion de Disponibilité des Médecins

## ✅ Changements Effectués

### 1. **Mise à jour du Schéma Prisma** (`backend/prisma/schema.prisma`)

#### Modèle Doctor - Ajout du champ `is_available`
```prisma
model Doctor {
  // ... champs existants ...
  is_available  Boolean  @default(true) // Disponibilité en temps réel
  // ... relations ...
  @@index([is_available])
}
```

#### Modèle Consultation - Ajout des champs temporels et statut
```prisma
model Consultation {
  // ... champs existants ...
  date_debut    DateTime? // Début de la consultation
  date_fin      DateTime? // Fin de la consultation
  status        ConsultationStatus @default(PREVUE) // Statut
  // ... relations ...
  @@index([status])
}

enum ConsultationStatus {
  PREVUE      // Consultation prévue
  EN_COURS    // En cours de consultation
  COMPLETEE   // Consultation terminée
  ANNULEE     // Annulée
}
```

---

## 🔧 Nouvelles Fonctionnalités Implémentées

### 2. **Service Consultations Amélioré** (`backend/src/services/consultations.ts`)

#### Fonctions Ajoutées:
- ✅ **`startConsultation()`** - Démarrer une consultation
  - Vérifie que le médecin est disponible
  - Crée une nouvelle consultation
  - Marque le médecin comme non disponible (`is_available = false`)
  - Enregistre l'action dans les logs d'audit

- ✅ **`endConsultation()`** - Terminer une consultation
  - Finalise la consultation avec diagnostic
  - Remplace le médecin comme disponible (`is_available = true`)
  - Enregistre l'action dans les logs d'audit

- ✅ **`getAvailableDoctors()`** - Récupérer les médecins disponibles
  - Filtre les médecins avec `is_available = true`
  - Filtre optionnel par spécialité
  - Retourne les détails complets du médecin

---

### 3. **Nouvelles Routes** 

#### A. Routes Consultations (`backend/src/routes/consultations.ts`)

| Endpoint | Méthode | Rôle | Description |
|----------|---------|------|-------------|
| `/consultations/start` | POST | DOCTOR | Démarrer une consultation |
| `/consultations/end` | POST | DOCTOR | Terminer une consultation |
| `/consultations/:id` | GET | DOCTOR/PATIENT/ADMIN | Récupérer consultation |
| `/consultations/patient/:patientId` | GET | PATIENT/DOCTOR/ADMIN | Consultations d'un patient |
| `/consultations/doctor/:doctorId` | GET | DOCTOR/ADMIN | Consultations d'un médecin |
| `/consultations/:id/prescriptions` | POST | DOCTOR | Ajouter ordonnance |
| `/consultations/:id/prescriptions` | GET | ALL | Obtenir ordonnances |

#### B. Nouvelle Route Médecins (`backend/src/routes/doctors.ts`)

```
GET /doctors/available
Query params:
  - speciality: Filtrer par spécialité (optionnel)
  
Rôles autorisés:
  - NURSE   (peut voir les médecins)
  - DOCTOR  (peut voir les médecins)
  - ADMIN   (accès complet)

Réponse:
{
  "message": "Médecins disponibles récupérés",
  "count": 5,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "specialite": "Cardiologie",
      "is_available": true,
      "user": { ... },
      "consultations": [ ... ]
    },
    ...
  ]
}
```

---

### 4. **Sécurité et Audit Implémentés**

#### Actions d'Audit Ajoutées (`backend/src/utils/audit.ts`)
- ✅ `CONSULTATION_STARTED` - Consultation démarrée
- ✅ `CONSULTATION_ENDED` - Consultation terminée
- ✅ `VIEW_AVAILABLE_DOCTORS` - Médecins disponibles consultés

#### Contrôle d'Accès (RBAC)
- ✅ JWT requis pour tous les endpoints
- ✅ Seuls les DOCTORS peuvent démarrer/terminer consultations
- ✅ Seuls les DOCTORS peuvent ajouter des ordonnances
- ✅ Les NURSES peuvent voir les médecins disponibles
- ✅ Vérification de propriété: patient peut voir ses propres consultations
- ✅ Vérification de propriété: médecin ne peut terminer que ses propres consultations

---

## 🚀 Utilisation

### Scénario 1: Infirmière cherche un médecin disponible

```bash
# 1. Infirmière demande les médecins disponibles
GET /doctors/available
Headers: Authorization: Bearer <token_infirmière>

# 2. Optionnel - filtrer par spécialité
GET /doctors/available?speciality=Cardiologie
```

### Scénario 2: Médecin démarre une consultation

```bash
# 1. Médecin démarre une consultation
POST /consultations/start
Headers: Authorization: Bearer <token_medecin>
Body: {
  "doctor_id": "uuid_du_medecin",
  "patient_id": "uuid_du_patient",
  "triage_id": "uuid_du_triage",
  "motif": "Consultation pour douleur thoracique"
}

# Résultat: is_available du médecin → false
# Une consultation est créée avec date_debut et status = EN_COURS
```

### Scénario 3: Médecin termine une consultation

```bash
# 2. Médecin termine la consultation
POST /consultations/end
Headers: Authorization: Bearer <token_medecin>
Body: {
  "consultation_id": "uuid_consultation",
  "diagnostic": "Angine de poitrine. Traitement recommandé: repos + nitrates"
}

# Résultat: is_available du médecin → true
# La consultation est marquée COMPLETEE avec date_fin
```

### Scénario 4: Médecin ajoute une ordonnance

```bash
# 3. Médecin ajoute une ordonnance
POST /consultations/{consultationId}/prescriptions
Headers: Authorization: Bearer <token_medecin>
Body: {
  "medicament": "Isordil",
  "dosage": "5mg",
  "duree": "30 jours"
}
```

---

## 📊 Règles Métier Implémentées

✅ Un médecin est **disponible** par défaut (`is_available = true`)
✅ Lorsqu'il démarre une consultation → `is_available = false`
✅ Lorsqu'il termine une consultation → `is_available = true`
✅ L'infirmière ne peut voir que les médecins disponibles
✅ Vérification que le médecin est vraiment disponible avant de commencer
✅ Empêcher deux consultations simultanées du même médecin
✅ Logs d'audit de toutes les actions importantes
✅ Gestion des erreurs (médecin introuvable, déjà occupé, etc.)

---

## ⚠️ Prochaines Étapes - IMPORTANT

### Avant de tester en production:

1. **Exécuter la Migration Prisma**
   ```bash
   cd backend
   docker-compose up -d  # Démarrer PostgreSQL
   npx prisma migrate dev --name add_doctor_availability
   npx prisma generate  # Régénérer les types Prisma
   ```

2. **Installer cookie-parser (optionnel)**
   ```bash
   npm install cookie-parser
   ```

3. **Redémarrer les services**
   ```bash
   docker-compose restart backend
   ```

4. **Tester les endpoints** avec Postman/curl

---

## 📝 Fichiers Modifiés

- ✅ `backend/prisma/schema.prisma` - Ajout champs Doctor et Consultation
- ✅ `backend/src/services/consultations.ts` - 3 nouvelles fonctions
- ✅ `backend/src/routes/consultations.ts` - Créé (nouveaux endpoints)
- ✅ `backend/src/routes/doctors.ts` - Ajout route `/available`
- ✅ `backend/src/app.ts` - Import et montage routes consultations
- ✅ `backend/src/utils/audit.ts` - Ajout actions d'audit
- ✅ `backend/src/middleware/rbac.ts` - Déjà supporté

---

## 🎯 Bonus - Vérifications Implémentées

- ✅ Empêcher qu'un médecin lance 2 consultations en même temps
- ✅ Vérifier que `is_available = true` avant start consultation
- ✅ Vérifier l'existence du médecin et du patient
- ✅ Logs d'audit complets
- ✅ Gestion des erreurs détaillées
- ✅ Accès basé sur les rôles
- ✅ Vérification de propriété des ressources

---

## 🔐 Sécurité

- ✅ **Authentication**: JWT requis
- ✅ **Authorization**: Contrôle d'accès par rôle (RBAC)
- ✅ **Resource Ownership**: Vérification que l'utilisateur accède à ses propres données
- ✅ **Audit Trail**: Toutes les actions enregistrées
- ✅ **Input Validation**: Vérifications des champs requis
- ✅ **Error Handling**: Gestion gracieuse des erreurs

---

**Status: ✅ COMPLET - Prêt à tester après migration BD**
