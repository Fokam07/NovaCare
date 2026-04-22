#!/bin/bash
# Script de test pour le système de gestion de disponibilité des médecins
# Remplacez les variables par vos vraies valeurs

# Variables
BASE_URL="http://localhost:3000"
DOCTOR_TOKEN="your_doctor_token_here"
NURSE_TOKEN="your_nurse_token_here"
ADMIN_TOKEN="your_admin_token_here"

DOCTOR_ID="uuid_doctor"
PATIENT_ID="uuid_patient"
TRIAGE_ID="uuid_triage"
CONSULTATION_ID="uuid_consultation"

echo "🏥 Tests du Système de Gestion de Disponibilité des Médecins"
echo "=============================================================="

# Test 1: Obtenir les médecins disponibles
echo -e "\n\n📋 TEST 1: Récupérer les médecins disponibles"
echo "GET /doctors/available"
curl -X GET "$BASE_URL/doctors/available" \
  -H "Authorization: Bearer $NURSE_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 2: Obtenir les médecins disponibles avec filtre par spécialité
echo -e "\n\n📋 TEST 2: Récupérer les médecins disponibles (filtré par spécialité)"
echo "GET /doctors/available?speciality=Cardiologie"
curl -X GET "$BASE_URL/doctors/available?speciality=Cardiologie" \
  -H "Authorization: Bearer $NURSE_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 3: Médecin démarre une consultation
echo -e "\n\n📋 TEST 3: Médecin démarre une consultation"
echo "POST /consultations/start"
curl -X POST "$BASE_URL/consultations/start" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_id": "'$DOCTOR_ID'",
    "patient_id": "'$PATIENT_ID'",
    "triage_id": "'$TRIAGE_ID'",
    "motif": "Consultation pour douleur thoracique"
  }' \
  -v

# Test 4: Vérifier que le médecin n'est plus disponible
echo -e "\n\n📋 TEST 4: Vérifier la disponibilité du médecin (should be false now)"
echo "GET /doctors/available"
curl -X GET "$BASE_URL/doctors/available" \
  -H "Authorization: Bearer $NURSE_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 5: Médecin ajoute une ordonnance
echo -e "\n\n📋 TEST 5: Médecin ajoute une ordonnance"
echo "POST /consultations/{consultationId}/prescriptions"
curl -X POST "$BASE_URL/consultations/$CONSULTATION_ID/prescriptions" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "medicament": "Isordil",
    "dosage": "5mg",
    "duree": "30 jours"
  }' \
  -v

# Test 6: Médecin récupère les détails de la consultation
echo -e "\n\n📋 TEST 6: Récupérer les détails de la consultation"
echo "GET /consultations/{consultationId}"
curl -X GET "$BASE_URL/consultations/$CONSULTATION_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 7: Médecin récupère les ordonnances
echo -e "\n\n📋 TEST 7: Récupérer les ordonnances"
echo "GET /consultations/{consultationId}/prescriptions"
curl -X GET "$BASE_URL/consultations/$CONSULTATION_ID/prescriptions" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 8: Médecin termine la consultation
echo -e "\n\n📋 TEST 8: Médecin termine la consultation"
echo "POST /consultations/end"
curl -X POST "$BASE_URL/consultations/end" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "consultation_id": "'$CONSULTATION_ID'",
    "diagnostic": "Angine de poitrine. Traitement recommandé: repos + nitrates"
  }' \
  -v

# Test 9: Vérifier que le médecin est à nouveau disponible
echo -e "\n\n📋 TEST 9: Vérifier la disponibilité du médecin (should be true now)"
echo "GET /doctors/available"
curl -X GET "$BASE_URL/doctors/available" \
  -H "Authorization: Bearer $NURSE_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 10: Récupérer les consultations du patient
echo -e "\n\n📋 TEST 10: Récupérer les consultations du patient"
echo "GET /consultations/patient/{patientId}"
curl -X GET "$BASE_URL/consultations/patient/$PATIENT_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -v

# Test 11: Récupérer les consultations du médecin
echo -e "\n\n📋 TEST 11: Récupérer les consultations du médecin"
echo "GET /consultations/doctor/{doctorId}"
curl -X GET "$BASE_URL/consultations/doctor/$DOCTOR_ID" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -v

echo -e "\n\n✅ Tests terminés!"
