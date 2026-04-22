import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Insertion des utilisateurs fictifs...');

  // Données des utilisateurs
  const users = [
    {
      email: 'admin@nova.care',
      password: 'admin123',
      nom: 'Dupont',
      prenom: 'Admin',
      role: 'ADMIN',
    },
    {
      email: 'doctor@nova.care',
      password: 'doctor123',
      nom: 'Smith',
      prenom: 'Jean',
      role: 'DOCTOR',
      doctor: { specialite: 'Cardiologie', numero_ordre: 'C12345' },
    },
    {
      email: 'nurse@nova.care',
      password: 'nurse123',
      nom: 'Martin',
      prenom: 'Marie',
      role: 'NURSE',
      nurse: { service: 'Urgences' },
    },
    {
      email: 'patient@nova.care',
      password: 'patient123',
      nom: 'Dupont',
      prenom: 'Pierre',
      role: 'PATIENT',
      patient: {
        sexe: 'M',
        date_naissance: '1990-05-15',
        telephone: '0612345678',
        adresse: '123 Rue de Paris, 75000 Paris',
      },
    },
  ];

  for (const userData of users) {
    try {
      // Vérifier si l'utilisateur existe déjà
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(`✓ ${userData.email} existe déjà`);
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
          role: userData.role as any,
        },
      });

      console.log(`✓ ${userData.email} créé (ID: ${user.id})`);

      // Créer le profil spécifique (Doctor/Nurse/Patient)
      if (userData.role === 'DOCTOR' && userData.doctor) {
        await prisma.doctor.create({
          data: {
            user_id: user.id,
            specialite: userData.doctor.specialite,
            numero_ordre: userData.doctor.numero_ordre,
          },
        });
        console.log(`  └─ Profil Doctor créé`);
      }

      if (userData.role === 'NURSE' && userData.nurse) {
        await prisma.nurse.create({
          data: {
            user_id: user.id,
            service: userData.nurse.service,
          },
        });
        console.log(`  └─ Profil Nurse créé`);
      }

      if (userData.role === 'PATIENT' && userData.patient) {
        await prisma.patient.create({
          data: {
            user_id: user.id,
            ...userData.patient,
          },
        });
        console.log(`  └─ Profil Patient créé`);
      }
    } catch (error) {
      console.error(`✗ Erreur pour ${userData.email}:`, error);
    }
  }

  console.log('\n📋 Utilisateurs créés:');
  console.log('================================');
  console.log('🔐 ADMIN');
  console.log('   Email: admin@nova.care');
  console.log('   Mot-de-passe: admin123\n');
  
  console.log('👨‍⚕️ DOCTOR');
  console.log('   Email: doctor@nova.care');
  console.log('   Mot-de-passe: doctor123\n');
  
  console.log('👩‍⚕️ NURSE');
  console.log('   Email: nurse@nova.care');
  console.log('   Mot-de-passe: nurse123\n');
  
  console.log('👤 PATIENT');
  console.log('   Email: patient@nova.care');
  console.log('   Mot-de-passe: patient123\n');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('✅ Seed terminé!');
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
