-- AlterTable
ALTER TABLE "User" ADD COLUMN     "password" TEXT;

-- AlterTable
ALTER TABLE "Envelope" ADD COLUMN     "baseEnvelopeId" TEXT;

-- CreateIndex
CREATE INDEX "Envelope_baseEnvelopeId_idx" ON "Envelope"("baseEnvelopeId");

