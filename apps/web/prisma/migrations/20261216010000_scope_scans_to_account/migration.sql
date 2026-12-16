ALTER TABLE "Scan" ADD COLUMN "userId" TEXT;

CREATE INDEX "Scan_userId_idx" ON "Scan"("userId");
