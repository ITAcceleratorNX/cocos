-- CreateEnum
CREATE TYPE "ReceiptClaimStatus" AS ENUM ('UNDER_REVIEW', 'CONFIRMED', 'BONUS_PAID', 'REJECTED');

-- CreateEnum
CREATE TYPE "ReceiptOcrStatus" AS ENUM ('OK', 'PARTIAL', 'FAILED');

-- CreateTable
CREATE TABLE "ReceiptClaim" (
    "id" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "productId" TEXT,
    "referralEventId" TEXT,
    "status" "ReceiptClaimStatus" NOT NULL DEFAULT 'UNDER_REVIEW',
    "ocrStatus" "ReceiptOcrStatus" NOT NULL DEFAULT 'FAILED',
    "fileName" TEXT NOT NULL,
    "fileMime" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileSha256" TEXT NOT NULL,
    "receiptNumber" TEXT,
    "receiptSeller" TEXT,
    "purchasedAt" TIMESTAMP(3),
    "totalKzt" INTEGER,
    "cocoTotalKzt" INTEGER,
    "ocrRawText" TEXT,
    "rejectReason" TEXT,
    "bonusLedgerId" TEXT,
    "duplicateOfId" TEXT,
    "duplicateWarning" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,

    CONSTRAINT "ReceiptClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReceiptLineItem" (
    "id" TEXT NOT NULL,
    "claimId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPriceKzt" INTEGER,
    "lineTotalKzt" INTEGER,
    "matchedProductId" TEXT,
    "includedInBonus" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ReceiptLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "claimId" TEXT,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReceiptClaim_partnerId_createdAt_idx" ON "ReceiptClaim"("partnerId", "createdAt");
CREATE INDEX "ReceiptClaim_status_createdAt_idx" ON "ReceiptClaim"("status", "createdAt");
CREATE INDEX "ReceiptClaim_fileSha256_idx" ON "ReceiptClaim"("fileSha256");
CREATE INDEX "ReceiptClaim_receiptNumber_idx" ON "ReceiptClaim"("receiptNumber");
CREATE INDEX "ReceiptLineItem_claimId_idx" ON "ReceiptLineItem"("claimId");
CREATE INDEX "Notification_partnerId_createdAt_idx" ON "Notification"("partnerId", "createdAt");

-- AddForeignKey
ALTER TABLE "ReceiptClaim" ADD CONSTRAINT "ReceiptClaim_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ReceiptClaim" ADD CONSTRAINT "ReceiptClaim_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ReceiptClaim" ADD CONSTRAINT "ReceiptClaim_referralEventId_fkey" FOREIGN KEY ("referralEventId") REFERENCES "ReferralEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ReceiptClaim" ADD CONSTRAINT "ReceiptClaim_bonusLedgerId_fkey" FOREIGN KEY ("bonusLedgerId") REFERENCES "BonusLedger"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ReceiptClaim" ADD CONSTRAINT "ReceiptClaim_duplicateOfId_fkey" FOREIGN KEY ("duplicateOfId") REFERENCES "ReceiptClaim"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ReceiptLineItem" ADD CONSTRAINT "ReceiptLineItem_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "ReceiptClaim"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReceiptLineItem" ADD CONSTRAINT "ReceiptLineItem_matchedProductId_fkey" FOREIGN KEY ("matchedProductId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "ReceiptClaim"("id") ON DELETE SET NULL ON UPDATE CASCADE;
