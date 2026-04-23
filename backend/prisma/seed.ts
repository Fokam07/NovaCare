import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seed - Initialisation de la base de données...\n');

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

  // ============= CRÉATION DES UTILISATEURS =============
  console.log('\n👥 Création des utilisateurs...');
  const users = [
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
      secretary: { department: 'Secrétariat' },
    },
    {
      email: 'doctor@nova.care',
      password: 'doctor123',
      nom: 'Smith',
      prenom: 'Jean',
      role: 'DOCTOR' as const,
      doctor: { 
        speciality_id: '', // À remplir
        numero_ordre: 'C12345' 
      },
    },
    {
      email: 'nurse@nova.care',
      password: 'nurse123',
      nom: 'Martin',
      prenom: 'Marie',
      role: 'NURSE' as const,
      nurse: { 
        speciality_id: '',  // À remplir
        service: 'Urgences' 
      },
    },
    {
      email: 'patient@nova.care',
      password: 'patient123',
      nom: 'Dupont',
      prenom: 'Pierre',
      role: 'PATIENT' as const,
      patient: {
        sexe: 'M',
        date_naissance: '1990-05-15',
        telephone: '0612345678',
        adresse: '123 Rue de Paris, 75000 Paris',
      },
    },
  ];

  // Remplir les specialty_ids pour Doctor et Nurse
  users.forEach(user => {
    if (user.doctor) {
      user.doctor.speciality_id = specialtyMap['Cardiologie'] || '';
    }
    if (user.nurse) {
      user.nurse.speciality_id = specialtyMap['Urgences'] || '';
    }
  });

  for (const userData of users) {
    try {
      // Vérifier si l'utilisateur existe déjà
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(`  ✓ ${userData.email} existe déjà`);
        continue;
      }

      // Hacher le mot de passe
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // Créer l'utilisateur
      const user = await prisma.user.create({
        data: {
          email: userData.email,
          password: hashedPassword,
          nom: userData.nom,
          prenom: userData.prenom,
          role: userData.role as any, // Force cast pour SECRETARY
        },
      });

      console.log(`  ✓ ${userData.email} créé`);

      // Créer le profil spécifique
      if (userData.role === 'DOCTOR' && userData.doctor) {
        await prisma.doctor.create({
          data: {
            user_id: user.id,
            speciality_id: userData.doctor.speciality_id,
            numero_ordre: userData.doctor.numero_ordre,
          },
        });
        console.log(`    └─ Profil Doctor créé (Cardiologie)`);
      }

      if (userData.role === 'NURSE' && userData.nurse) {
        await prisma.nurse.create({
          data: {
            user_id: user.id,
            speciality_id: userData.nurse.speciality_id,
            service: userData.nurse.service,
          },
        });
        console.log(`    └─ Profil Nurse créé (Urgences)`);
      }

      if (userData.role === 'PATIENT' && userData.patient) {
        await prisma.patient.create({
          data: {
            user_id: user.id,
            ...userData.patient,
            is_account_active: true,
          },
        });
        console.log(`    └─ Profil Patient créé`);
      }

      if (userData.role === 'SECRETARY' && userData.secretary) {
        await prisma.secretary.create({
          data: {
            user_id: user.id,
            department: userData.secretary.department,
          },
        });
        console.log(`    └─ Profil Secretary créé`);
      }
    } catch (error) {
      console.error(`  ✗ Erreur pour ${userData.email}:`, error);
    }
  }

  console.log('\n📋 ================================');
  console.log('🔐 ADMIN');
  console.log('   Email: admin@nova.care');
  console.log('   Mot-de-passe: admin123\n');

  console.log('🔑 SECRETARY');
  console.log('   Email: secretary@nova.care');
  console.log('   Mot-de-passe: secretary123\n');
  
  console.log('👨‍⚕️ DOCTOR');
  console.log('   Email: doctor@nova.care');
  console.log('   Mot-de-passe: doctor123');
  console.log('   Spécialité: Cardiologie\n');
  
  console.log('👩‍⚕️ NURSE');
  console.log('   Email: nurse@nova.care');
  console.log('   Mot-de-passe: nurse123');
  console.log('   Service: Urgences\n');
  
  console.log('👤 PATIENT');
  console.log('   Email: patient@nova.care');
  console.log('   Mot-de-passe: patient123\n');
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
