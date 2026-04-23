import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Helper functions
function generateRandomDate(startYear = 1950, endYear = 2005): string {
  const start = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

function generatePhone(): string {
  return '06' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
}

const firstNames = [
  'Jean', 'Marie', 'Pierre', 'Anne', 'Michel', 'Françoise', 'Jacques', 'Christine',
  'Philippe', 'Isabelle', 'Patrick', 'Martine', 'Marc', 'Nathalie', 'Alain', 'Valérie',
  'Dominique', 'Caroline', 'Bernard', 'Sylvie', 'Olivier', 'Mélanie', 'Laurent', 'Jennifer',
  'François', 'Sandrine', 'Thierry', 'Virginie', 'Luc', 'Delphine', 'David', 'Stéphanie'
];

const lastNames = [
  'Martin', 'Bernard', 'Thomas', 'Robert', 'Petit', 'Richard', 'Durand', 'Lefevre',
  'Michel', 'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel',
  'Gimenez', 'Lefebvre', 'Clement', 'Gauthier', 'Rolland', 'Benard', 'Leclerc', 'Fabre',
  'Roussel', 'Blanc', 'Dubois', 'Dupont', 'Gérard', 'Fontaine', 'Barbier', 'Clément'
];

const addresses = [
  'Rue de Paris', 'Rue de Lyon', 'Rue de Marseille', 'Rue de Toulouse',
  'Avenue de la République', 'Rue du Faubourg Saint-Antoine', 'Boulevard Saint-Germain',
  'Rue de la Paix', 'Rue du Commerce', 'Boulevard des Capucines'
];

async function main() {
  console.log('🌱 Seed - Initialisation complète de la base de données...\n');

  // ============= CRÉATION DES SPÉCIALITÉS =============
  console.log('📋 Création des spécialités...');
  const specialties = [
    { name: 'Cardiologie', description: 'Spécialité du cœur et des vaisseaux' },
    { name: 'Pédiatrie', description: 'Spécialité pour les enfants' },
    { name: 'Dermatologie', description: 'Spécialité de la peau' },
    { name: 'Urgences', description: 'Service des urgences' },
    { name: 'Neurologie', description: 'Spécialité du système nerveux' },
    { name: 'Orthopédie', description: 'Spécialité des os et articulations' },
  ];

  const specialtyMap: Record<string, string> = {};
  for (const specialty of specialties) {
    const existing = await prisma.specialty.findUnique({
      where: { name: specialty.name },
    });
    if (existing) {
      specialtyMap[specialty.name] = existing.id;
      console.log(`  ✓ ${specialty.name} existe déjà`);
    } else {
      const created = await prisma.specialty.create({
        data: specialty,
      });
      specialtyMap[specialty.name] = created.id;
      console.log(`  ✓ ${specialty.name} créée`);
    }
  }

  // ============= CRÉATION DES UTILISATEURS DE BASE =============
  console.log('\n👥 Création des utilisateurs de base...');
  const baseUsers = [
    {
      email: 'admin@nova.care',
      password: 'admin123',
      nom: 'Dupont',
      prenom: 'Admin',
      role: 'ADMIN' as const,
    },
    {
      email: 'secretary@nova.care',
      password: 'secretary123',
      nom: 'Lefebvre',
      prenom: 'Sophie',
      role: 'SECRETARY' as const,
    },
    {
      email: 'secretary2@nova.care',
      password: 'secretary123',
      nom: 'Leclerc',
      prenom: 'Michèle',
      role: 'SECRETARY' as const,
    },
    {
      email: 'patient@nova.care',
      password: 'patient123',
      nom: 'Dupont',
      prenom: 'Pierre',
      role: 'PATIENT' as const,
    },
  ];

  // Créer les utilisateurs de base
  for (const userData of baseUsers) {
    try {
      const existing = await prisma.user.findUnique({ where: { email: userData.email } });
      if (existing) {
        console.log(`  ✓ ${userData.email} existe déjà`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await prisma.user.create({
        data: {
          email: userData.email,
          password: hashedPassword,
          nom: userData.nom,
          prenom: userData.prenom,
          role: userData.role as any,
        },
      });

      console.log(`  ✓ ${userData.email} créé`);

      if (userData.role === 'SECRETARY') {
        await prisma.secretary.create({
          data: {
            user_id: user.id,
            department: 'Secrétariat',
          },
        });
      }

      if (userData.role === 'PATIENT') {
        await prisma.patient.create({
          data: {
            user_id: user.id,
            sexe: 'M',
            date_naissance: '1990-05-15',
            telephone: generatePhone(),
            adresse: '123 Rue de Paris, 75000 Paris',
            is_account_active: true,
          },
        });
      }
    } catch (error) {
      console.error(`  ✗ Erreur pour ${userData.email}:`, error);
    }
  }

  // ============= CRÉATION DES DOCTEURS =============
  console.log('\n👨‍⚕️ Création des docteurs...');
  const doctorSpecs = [
    { spec: 'Cardiologie', count: 3 },
    { spec: 'Pédiatrie', count: 2 },
    { spec: 'Dermatologie', count: 2 },
    { spec: 'Neurologie', count: 2 },
    { spec: 'Orthopédie', count: 2 },
  ];

  let doctorCount = 0;
  for (const { spec, count } of doctorSpecs) {
    for (let i = 0; i < count; i++) {
      try {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const email = `doctor.${spec.toLowerCase()}.${i + 1}@nova.care`;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) continue;

        const hashedPassword = await bcrypt.hash('doctor123', 10);
        const user = await prisma.user.create({
          data: {
            email,
            password: hashedPassword,
            nom: lastName,
            prenom: firstName,
            role: 'DOCTOR',
          },
        });

        await prisma.doctor.create({
          data: {
            user_id: user.id,
            speciality_id: specialtyMap[spec],
            numero_ordre: `C${Math.random().toString().slice(2, 8)}`,
            is_available: Math.random() > 0.3, // 70% disponibles
          },
        });

        doctorCount++;
        console.log(`  ✓ Dr. ${firstName} ${lastName} - ${spec}`);
      } catch (error) {
        console.error(`  ✗ Erreur création docteur: ${error}`);
      }
    }
  }
  console.log(`  ✓ Total: ${doctorCount} docteurs créés`);

  // ============= CRÉATION DES INFIRMIÈRES =============
  console.log('\n👩‍⚕️ Création des infirmières...');
  const nurseSpecs = [
    { spec: 'Urgences', count: 3 },
    { spec: 'Cardiologie', count: 2 },
  ];

  let nurseCount = 0;
  for (const { spec, count } of nurseSpecs) {
    for (let i = 0; i < count; i++) {
      try {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const email = `nurse.${spec.toLowerCase()}.${i + 1}@nova.care`;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) continue;

        const hashedPassword = await bcrypt.hash('nurse123', 10);
        const user = await prisma.user.create({
          data: {
            email,
            password: hashedPassword,
            nom: lastName,
            prenom: firstName,
            role: 'NURSE',
          },
        });

        await prisma.nurse.create({
          data: {
            user_id: user.id,
            speciality_id: specialtyMap[spec],
            service: spec,
          },
        });

        nurseCount++;
        console.log(`  ✓ Inf. ${firstName} ${lastName} - ${spec}`);
      } catch (error) {
        console.error(`  ✗ Erreur création infirmière: ${error}`);
      }
    }
  }
  console.log(`  ✓ Total: ${nurseCount} infirmières créées`);

  // ============= CRÉATION DES PATIENTS =============
  console.log('\n👤 Création de 100+ patients...');
  let patientCount = 0;
  const existingEmails = new Set();
  
  // Récupérer les emails existants
  const existingUsers = await prisma.user.findMany({
    where: { role: 'PATIENT' },
    select: { email: true },
  });
  existingUsers.forEach(u => existingEmails.add(u.email));

  for (let i = 0; i < 110; i++) {
    try {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const email = `patient.${i + 1}@nova.care`;

      if (existingEmails.has(email)) continue;

      const hashedPassword = await bcrypt.hash('patient123', 10);
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          nom: lastName,
          prenom: firstName,
          role: 'PATIENT',
        },
      });

      const address = addresses[Math.floor(Math.random() * addresses.length)];
      const houseNum = Math.floor(Math.random() * 999) + 1;

      await prisma.patient.create({
        data: {
          user_id: user.id,
          sexe: Math.random() > 0.5 ? 'M' : 'F',
          date_naissance: generateRandomDate(),
          telephone: generatePhone(),
          adresse: `${houseNum} ${address}, 75000 Paris`,
          is_account_active: true,
        },
      });

      patientCount++;
      if (patientCount % 20 === 0) {
        console.log(`  ✓ ${patientCount} patients créés...`);
      }
    } catch (error) {
      // Skip errors for duplicate patients
    }
  }
  console.log(`  ✓ Total: ${patientCount} patients créés`);

  // ============= AFFICHAGE DES IDENTIFIANTS =============
  console.log('\n📋 ================================');
  console.log('🔐 ADMIN');
  console.log('   Email: admin@nova.care');
  console.log('   Mot-de-passe: admin123\n');

  console.log('🔑 SECRETAIRE');
  console.log('   Email: secretary@nova.care');
  console.log('   Mot-de-passe: secretary123\n');

  console.log('👨‍⚕️ DOCTEUR (Cardiologie)');
  console.log('   Email: doctor.cardiologie.1@nova.care');
  console.log('   Mot-de-passe: doctor123\n');

  console.log('👩‍⚕️ INFIRMIÈRE (Urgences)');
  console.log('   Email: nurse.urgences.1@nova.care');
  console.log('   Mot-de-passe: nurse123\n');

  console.log('👤 PATIENT');
  console.log('   Email: patient@nova.care');
  console.log('   Mot-de-passe: patient123\n');

  console.log('📊 STATISTIQUES');
  console.log(`   Docteurs: ${doctorCount}`);
  console.log(`   Infirmières: ${nurseCount}`);
  console.log(`   Patients: ${patientCount}`);
  console.log('================================\n');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('✅ Seed terminé avec succès!');
  })
  .catch(async (e) => {
    console.error('❌ Erreur lors du seed:', e);
    await prisma.$disconnect();
    // @ts-ignore
    process.exit(1);
  });
