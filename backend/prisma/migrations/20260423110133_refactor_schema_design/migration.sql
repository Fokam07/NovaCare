-- CreateEnum
CREATE TYPE "WaitingStatus" AS ENUM ('EN_ATTENTE', 'ASSIGNE', 'ANNULE');

-- DropForeignKey
ALTER TABLE "Patient" DROP CONSTRAINT "Patient_assigned_doctor_id_fkey";

-- DropForeignKey
ALTER TABLE "Triage" DROP CONSTRAINT "Triage_nurse_id_fkey";

-- AlterTable
ALTER TABLE "Consultation" ALTER COLUMN "doctor_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "VitalSigns" ALTER COLUMN "nurse_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "WaitingList" ADD COLUMN     "status" "WaitingStatus" NOT NULL DEFAULT 'EN_ATTENTE';

-- CreateIndex
CREATE INDEX "WaitingList_status_idx" ON "WaitingList"("status");

-- AddForeignKey
ALTER TABLE "Triage" ADD CONSTRAINT "Triage_nurse_id_fkey" FOREIGN KEY ("nurse_id") REFERENCES "Nurse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
