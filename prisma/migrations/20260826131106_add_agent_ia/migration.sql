-- CreateEnum
CREATE TYPE "AiMessageRole" AS ENUM ('user', 'assistant');

-- CreateEnum
CREATE TYPE "ScheduledMessageStatus" AS ENUM ('en_attente', 'envoye', 'echec', 'annule');

-- CreateEnum
CREATE TYPE "ScheduledRecipientStatus" AS ENUM ('en_attente', 'envoye', 'echec');

-- CreateTable
CREATE TABLE "AiConversation" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiMessage" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" "AiMessageRole" NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduledWhatsappMessage" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "scheduledFor" TIMESTAMP(3) NOT NULL,
    "status" "ScheduledMessageStatus" NOT NULL DEFAULT 'en_attente',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScheduledWhatsappMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduledWhatsappRecipient" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "scheduledMessageId" TEXT NOT NULL,
    "locataireId" TEXT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "status" "ScheduledRecipientStatus" NOT NULL DEFAULT 'en_attente',
    "sentAt" TIMESTAMP(3),
    "error" TEXT,

    CONSTRAINT "ScheduledWhatsappRecipient_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AiConversation_tenantId_idx" ON "AiConversation"("tenantId");

-- CreateIndex
CREATE INDEX "AiConversation_tenantId_userId_idx" ON "AiConversation"("tenantId", "userId");

-- CreateIndex
CREATE INDEX "AiMessage_tenantId_idx" ON "AiMessage"("tenantId");

-- CreateIndex
CREATE INDEX "AiMessage_conversationId_idx" ON "AiMessage"("conversationId");

-- CreateIndex
CREATE INDEX "ScheduledWhatsappMessage_tenantId_idx" ON "ScheduledWhatsappMessage"("tenantId");

-- CreateIndex
CREATE INDEX "ScheduledWhatsappMessage_tenantId_status_scheduledFor_idx" ON "ScheduledWhatsappMessage"("tenantId", "status", "scheduledFor");

-- CreateIndex
CREATE INDEX "ScheduledWhatsappRecipient_tenantId_idx" ON "ScheduledWhatsappRecipient"("tenantId");

-- CreateIndex
CREATE INDEX "ScheduledWhatsappRecipient_scheduledMessageId_idx" ON "ScheduledWhatsappRecipient"("scheduledMessageId");

-- AddForeignKey
ALTER TABLE "AiConversation" ADD CONSTRAINT "AiConversation_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiMessage" ADD CONSTRAINT "AiMessage_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiMessage" ADD CONSTRAINT "AiMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledWhatsappMessage" ADD CONSTRAINT "ScheduledWhatsappMessage_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledWhatsappRecipient" ADD CONSTRAINT "ScheduledWhatsappRecipient_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledWhatsappRecipient" ADD CONSTRAINT "ScheduledWhatsappRecipient_scheduledMessageId_fkey" FOREIGN KEY ("scheduledMessageId") REFERENCES "ScheduledWhatsappMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledWhatsappRecipient" ADD CONSTRAINT "ScheduledWhatsappRecipient_locataireId_fkey" FOREIGN KEY ("locataireId") REFERENCES "Locataire"("id") ON DELETE SET NULL ON UPDATE CASCADE;
