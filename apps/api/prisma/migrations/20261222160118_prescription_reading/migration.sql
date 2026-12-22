-- CreateEnum
CREATE TYPE "PrescriptionStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "TranscriptionConfidence" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateTable
CREATE TABLE "Prescription" (
    "id" SERIAL NOT NULL,
    "deviceId" TEXT,
    "status" "PrescriptionStatus" NOT NULL DEFAULT 'PENDING',
    "city" TEXT,
    "notes" TEXT,
    "verifiedTranscriptionId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prescription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrescriptionImage" (
    "id" SERIAL NOT NULL,
    "prescriptionId" INTEGER NOT NULL,
    "bytes" BYTEA NOT NULL,
    "contentType" TEXT NOT NULL DEFAULT 'image/jpeg',
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrescriptionImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrescriptionTranscription" (
    "id" SERIAL NOT NULL,
    "prescriptionId" INTEGER NOT NULL,
    "deviceId" TEXT,
    "text" TEXT NOT NULL,
    "confidence" "TranscriptionConfidence" NOT NULL DEFAULT 'MEDIUM',
    "voteCount" INTEGER NOT NULL DEFAULT 0,
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrescriptionTranscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrescriptionTranscriptionVote" (
    "id" SERIAL NOT NULL,
    "transcriptionId" INTEGER NOT NULL,
    "deviceId" TEXT NOT NULL,
    "vote" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrescriptionTranscriptionVote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrescriptionComment" (
    "id" SERIAL NOT NULL,
    "prescriptionId" INTEGER NOT NULL,
    "deviceId" TEXT,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrescriptionComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrescriptionMedicine" (
    "id" SERIAL NOT NULL,
    "transcriptionId" INTEGER NOT NULL,
    "medicineId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrescriptionMedicine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrescriptionReport" (
    "id" SERIAL NOT NULL,
    "prescriptionId" INTEGER NOT NULL,
    "deviceId" TEXT,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrescriptionReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Prescription_verifiedTranscriptionId_key" ON "Prescription"("verifiedTranscriptionId");

-- CreateIndex
CREATE INDEX "Prescription_status_idx" ON "Prescription"("status");

-- CreateIndex
CREATE INDEX "Prescription_createdAt_idx" ON "Prescription"("createdAt");

-- CreateIndex
CREATE INDEX "Prescription_deviceId_idx" ON "Prescription"("deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "PrescriptionImage_prescriptionId_key" ON "PrescriptionImage"("prescriptionId");

-- CreateIndex
CREATE INDEX "PrescriptionTranscription_prescriptionId_idx" ON "PrescriptionTranscription"("prescriptionId");

-- CreateIndex
CREATE INDEX "PrescriptionTranscription_voteCount_idx" ON "PrescriptionTranscription"("voteCount");

-- CreateIndex
CREATE INDEX "PrescriptionTranscriptionVote_transcriptionId_idx" ON "PrescriptionTranscriptionVote"("transcriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "PrescriptionTranscriptionVote_transcriptionId_deviceId_key" ON "PrescriptionTranscriptionVote"("transcriptionId", "deviceId");

-- CreateIndex
CREATE INDEX "PrescriptionComment_prescriptionId_idx" ON "PrescriptionComment"("prescriptionId");

-- CreateIndex
CREATE INDEX "PrescriptionMedicine_medicineId_idx" ON "PrescriptionMedicine"("medicineId");

-- CreateIndex
CREATE UNIQUE INDEX "PrescriptionMedicine_transcriptionId_medicineId_key" ON "PrescriptionMedicine"("transcriptionId", "medicineId");

-- CreateIndex
CREATE INDEX "PrescriptionReport_prescriptionId_idx" ON "PrescriptionReport"("prescriptionId");

-- AddForeignKey
ALTER TABLE "Prescription" ADD CONSTRAINT "Prescription_verifiedTranscriptionId_fkey" FOREIGN KEY ("verifiedTranscriptionId") REFERENCES "PrescriptionTranscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionImage" ADD CONSTRAINT "PrescriptionImage_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "Prescription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionTranscription" ADD CONSTRAINT "PrescriptionTranscription_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "Prescription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionTranscriptionVote" ADD CONSTRAINT "PrescriptionTranscriptionVote_transcriptionId_fkey" FOREIGN KEY ("transcriptionId") REFERENCES "PrescriptionTranscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionComment" ADD CONSTRAINT "PrescriptionComment_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "Prescription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionMedicine" ADD CONSTRAINT "PrescriptionMedicine_transcriptionId_fkey" FOREIGN KEY ("transcriptionId") REFERENCES "PrescriptionTranscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionMedicine" ADD CONSTRAINT "PrescriptionMedicine_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "Medicine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrescriptionReport" ADD CONSTRAINT "PrescriptionReport_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "Prescription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

