/*
  Warnings:

  - You are about to drop the column `specialite` on the `Doctor` table. All the data in the column will be lost.
  - Added the required column `speciality_id` to the `Doctor` table without a default value. This is not possible if the table is not empty.
  - Added the required column `speciality_id` to the `Nurse` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'SECRETARY';

-- DropIndex
DROP INDEX "Doctor_specialite_idx";

-- AlterTable
ALTER TABLE "Doctor" DROP COLUMN "specialite",
ADD COLUMN     "speciality_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Nurse" ADD COLUMN     "is_available" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "speciality_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "assigned_doctor_id" TEXT,
ADD COLUMN     "is_account_active" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_hospitalized" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Specialty" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Specialty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Secretary" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "department" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Secretary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WaitingList" (
    "id" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "speciality_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WaitingList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatientNurse" (
    "id" TEXT NOT NULL,
    "patient_id" TEXT NOT NULL,
    "nurse_id" TEXT NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unassigned_at" TIMESTAMP(3),

    CONSTRAINT "PatientNurse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Specialty_name_key" ON "Specialty"("name");

-- CreateIndex
CREATE INDEX "Specialty_name_idx" ON "Specialty"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Secretary_user_id_key" ON "Secretary"("user_id");

-- CreateIndex
CREATE INDEX "Secretary_user_id_idx" ON "Secretary"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "WaitingList_patient_id_key" ON "WaitingList"("patient_id");

-- CreateIndex
CREATE INDEX "WaitingList_patient_id_idx" ON "WaitingList"("patient_id");

-- CreateIndex
CREATE INDEX "WaitingList_speciality_id_idx" ON "WaitingList"("speciality_id");

-- CreateIndex
CREATE INDEX "WaitingList_created_at_idx" ON "WaitingList"("created_at");

-- CreateIndex
CREATE INDEX "PatientNurse_patient_id_idx" ON "PatientNurse"("patient_id");

-- CreateIndex
CREATE INDEX "PatientNurse_nurse_id_idx" ON "PatientNurse"("nurse_id");

-- CreateIndex
CREATE INDEX "PatientNurse_assigned_at_idx" ON "PatientNurse"("assigned_at");

-- CreateIndex
CREATE UNIQUE INDEX "PatientNurse_patient_id_nurse_id_key" ON "PatientNurse"("patient_id", "nurse_id");

-- CreateIndex
CREATE INDEX "Doctor_speciality_id_idx" ON "Doctor"("speciality_id");

-- CreateIndex
CREATE INDEX "Nurse_speciality_id_idx" ON "Nurse"("speciality_id");

-- CreateIndex
CREATE INDEX "Nurse_is_available_idx" ON "Nurse"("is_available");

-- CreateIndex
CREATE INDEX "Patient_assigned_doctor_id_idx" ON "Patient"("assigned_doctor_id");

-- CreateIndex
CREATE INDEX "Patient_is_hospitalized_idx" ON "Patient"("is_hospitalized");

-- CreateIndex
CREATE INDEX "Patient_is_account_active_idx" ON "Patient"("is_account_active");

-- AddForeignKey
ALTER TABLE "Secretary" ADD CONSTRAINT "Secretary_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_assigned_doctor_id_fkey" FOREIGN KEY ("assigned_doctor_id") REFERENCES "Doctor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Doctor" ADD CONSTRAINT "Doctor_speciality_id_fkey" FOREIGN KEY ("speciality_id") REFERENCES "Specialty"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nurse" ADD CONSTRAINT "Nurse_speciality_id_fkey" FOREIGN KEY ("speciality_id") REFERENCES "Specialty"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitingList" ADD CONSTRAINT "WaitingList_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WaitingList" ADD CONSTRAINT "WaitingList_speciality_id_fkey" FOREIGN KEY ("speciality_id") REFERENCES "Specialty"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientNurse" ADD CONSTRAINT "PatientNurse_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientNurse" ADD CONSTRAINT "PatientNurse_nurse_id_fkey" FOREIGN KEY ("nurse_id") REFERENCES "Nurse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
