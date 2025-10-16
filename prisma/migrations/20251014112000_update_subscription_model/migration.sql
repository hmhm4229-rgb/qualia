-- Update mock sessions to include latest schema columns (no-op if already present)
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MockSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "qualificationId" TEXT NOT NULL,
    "qualificationCode" TEXT NOT NULL DEFAULT 'otsu4',
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" DATETIME,
    "userId" TEXT,
    "durationSec" INTEGER,
    "scoreOverall" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MockSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_MockSession" ("id", "qualificationId", "startedAt", "endedAt", "userId", "durationSec", "scoreOverall", "createdAt", "qualificationCode")
SELECT "id", "qualificationId", "startedAt", "endedAt", "userId", "durationSec", "scoreOverall", "createdAt", COALESCE("qualificationCode",'otsu4')
FROM "MockSession";
DROP TABLE "MockSession";
ALTER TABLE "new_MockSession" RENAME TO "MockSession";
CREATE INDEX "MockSession_userId_createdAt_idx" ON "MockSession"("userId", "createdAt");

-- Update subscriptions model
CREATE TABLE "new_Subscription" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "planCode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "currentPeriodEnd" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Subscription" ("id", "userId", "planCode", "status", "stripeCustomerId", "stripeSubscriptionId", "currentPeriodEnd", "createdAt", "updatedAt")
SELECT "id", "userId", "planCode", COALESCE("status",'pending'), "stripeCustomerId", "stripeSubscriptionId", "currentPeriodEnd", COALESCE("createdAt", CURRENT_TIMESTAMP), COALESCE("updatedAt", CURRENT_TIMESTAMP)
FROM "Subscription";
DROP TABLE "Subscription";
ALTER TABLE "new_Subscription" RENAME TO "Subscription";
CREATE UNIQUE INDEX "Subscription_userId_key" ON "Subscription"("userId");
CREATE INDEX "Subscription_userId_status_idx" ON "Subscription"("userId", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
