-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('essai', 'actif', 'impaye', 'suspendu');

-- CreateEnum
CREATE TYPE "BillingInterval" AS ENUM ('mensuel', 'annuel');

-- CreateEnum
CREATE TYPE "PlatformPaymentStatus" AS ENUM ('recu', 'echoue');

-- CreateTable
CREATE TABLE "SuperAdminUser" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "totpSecret" TEXT,
    "totpEnabled" BOOLEAN NOT NULL DEFAULT false,
    "backupCodesHash" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "SuperAdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubscriptionPlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "priceFcfa" INTEGER NOT NULL,
    "billingInterval" "BillingInterval" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencySubscription" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "planId" TEXT,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'essai',
    "trialEndsAt" TIMESTAMP(3),
    "currentPeriodEnd" TIMESTAMP(3),
    "lastPaymentAt" TIMESTAMP(3),
    "graceEndsAt" TIMESTAMP(3),
    "manualOverrideBy" TEXT,
    "manualOverrideAt" TIMESTAMP(3),
    "manualOverrideReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgencySubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformPayment" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "agencySubscriptionId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" "PlatformPaymentStatus" NOT NULL,
    "provider" TEXT,
    "externalReference" TEXT NOT NULL,
    "rawPayload" JSONB,
    "periodStart" TIMESTAMP(3),
    "periodEnd" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlatformPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformPaymentReminder" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "agencySubscriptionId" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlatformPaymentReminder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuperAdminAuditLog" (
    "id" TEXT NOT NULL,
    "superAdminUserId" TEXT NOT NULL,
    "superAdminEmail" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "tenantId" TEXT,
    "targetType" TEXT,
    "targetId" TEXT,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuperAdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuperAdminUser_email_key" ON "SuperAdminUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AgencySubscription_tenantId_key" ON "AgencySubscription"("tenantId");

-- CreateIndex
CREATE INDEX "AgencySubscription_status_idx" ON "AgencySubscription"("status");

-- CreateIndex
CREATE UNIQUE INDEX "PlatformPayment_externalReference_key" ON "PlatformPayment"("externalReference");

-- CreateIndex
CREATE INDEX "PlatformPayment_tenantId_idx" ON "PlatformPayment"("tenantId");

-- CreateIndex
CREATE INDEX "PlatformPayment_agencySubscriptionId_idx" ON "PlatformPayment"("agencySubscriptionId");

-- CreateIndex
CREATE INDEX "PlatformPaymentReminder_tenantId_idx" ON "PlatformPaymentReminder"("tenantId");

-- CreateIndex
CREATE INDEX "PlatformPaymentReminder_agencySubscriptionId_idx" ON "PlatformPaymentReminder"("agencySubscriptionId");

-- CreateIndex
CREATE INDEX "SuperAdminAuditLog_superAdminUserId_idx" ON "SuperAdminAuditLog"("superAdminUserId");

-- CreateIndex
CREATE INDEX "SuperAdminAuditLog_tenantId_idx" ON "SuperAdminAuditLog"("tenantId");

-- AddForeignKey
ALTER TABLE "AgencySubscription" ADD CONSTRAINT "AgencySubscription_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencySubscription" ADD CONSTRAINT "AgencySubscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformPayment" ADD CONSTRAINT "PlatformPayment_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Agency"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformPayment" ADD CONSTRAINT "PlatformPayment_agencySubscriptionId_fkey" FOREIGN KEY ("agencySubscriptionId") REFERENCES "AgencySubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlatformPaymentReminder" ADD CONSTRAINT "PlatformPaymentReminder_agencySubscriptionId_fkey" FOREIGN KEY ("agencySubscriptionId") REFERENCES "AgencySubscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuperAdminAuditLog" ADD CONSTRAINT "SuperAdminAuditLog_superAdminUserId_fkey" FOREIGN KEY ("superAdminUserId") REFERENCES "SuperAdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
