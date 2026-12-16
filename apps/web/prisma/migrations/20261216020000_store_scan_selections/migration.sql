CREATE TABLE "ScanSelection" (
    "scanId" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    CONSTRAINT "ScanSelection_pkey" PRIMARY KEY ("scanId", "componentId"),
    CONSTRAINT "ScanSelection_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ScanSelection_scanId_idx" ON "ScanSelection"("scanId");
