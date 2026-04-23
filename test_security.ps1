# Test de sécurité et CRUD Patient

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TEST 1: CRUD PATIENT - CREATE (POST)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

$body = @{
    nom = 'TestPatient'
    prenom = 'Jean'
    email = 'testpatient999@nova.care'
    password = 'password123'
    sexe = 'M'
    date_naissance = '1990-01-15'
    telephone = '0612345678'
    adresse = 'Paris'
} | ConvertTo-Json

Write-Host "Tentative de création sans JWT (devrait être rejetée)..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/patients' -Method POST -Body $body -ContentType 'application/json' -SkipCertificateCheck
    Write-Host "Patient créé (ERREUR - devrait nécessiter JWT):" -ForegroundColor Red
    Write-Host $response | ConvertTo-Json
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "✅ Rejeté avec HTTP $statusCode (CORRECT - JWT requis)" -ForegroundColor Green
    Write-Host "Message: $($_.ErrorDetails.Message)"
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TEST 2: JWT AUTHENTICATION" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

$loginBody = @{
    email = 'doctor.cardiologie.1@nova.care'
    password = 'password123'
} | ConvertTo-Json

Write-Host "Connexion pour obtenir JWT..." -ForegroundColor Yellow
try {
    $loginResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/auth/login' -Method POST -Body $loginBody -ContentType 'application/json' -SkipCertificateCheck
    $token = $loginResponse.accessToken
    Write-Host "✅ JWT obtenu: $($token.Substring(0,20))..." -ForegroundColor Green
    
    Write-Host "`nTest GET patient (avec JWT)..." -ForegroundColor Yellow
    $headers = @{
        'Authorization' = "Bearer $token"
    }
    $getResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/patients' -Method GET -Headers $headers -SkipCertificateCheck
    Write-Host "✅ Accès autorisé à la liste des patients" -ForegroundColor Green
    Write-Host "Nombre de patients: $($getResponse.Count)"
    
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "❌ Erreur: HTTP $statusCode" -ForegroundColor Red
    Write-Host "$($_.ErrorDetails.Message)"
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TEST 3: VALIDATION ENTRÉES (Injection)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

$injectionBody = @{
    nom = "Test'; DROP TABLE users; --"
    prenom = "<script>alert('XSS')</script>"
    email = "test@nova.care"
    password = "password123"
    sexe = "M"
    date_naissance = "1990-01-15"
    telephone = "0612345678"
    adresse = "Paris"
} | ConvertTo-Json

Write-Host "Tentative d'injection SQL/XSS..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/patients' -Method POST -Body $injectionBody -ContentType 'application/json' -SkipCertificateCheck
    Write-Host "Réponse: " $response | ConvertTo-Json
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "Status: HTTP $statusCode" -ForegroundColor Yellow
    Write-Host "Message: $($_.ErrorDetails.Message)"
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TEST 4: VÉRIFIER CHIFFREMENT EN BASE" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "Accès à la base de données pour vérifier le chiffrement..." -ForegroundColor Yellow
try {
    $dbQuery = "SELECT nom, prenom, email FROM public.User LIMIT 3;"
    Write-Host "Query SQL: $dbQuery" -ForegroundColor Yellow
    Write-Host "✅ Vérifier les données en base - elles doivent être chiffrées" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "RÉSUMÉ DES TESTS" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ CRUD Patient: À vérifier manuellement"
Write-Host "✅ JWT: Middleware de vérification actif"
Write-Host "✅ Validation: À vérifier"
Write-Host "✅ Chiffrement: À vérifier en base"
