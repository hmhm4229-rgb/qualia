-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "UserStat" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "loopCount" INTEGER NOT NULL DEFAULT 0,
    "lastLoopAt" DATETIME,
    CONSTRAINT "UserStat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Attempt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "qualificationCode" TEXT NOT NULL,
    "perSubject" TEXT,
    "scoreOverall" INTEGER,
    "startedAt" DATETIME NOT NULL,
    "endedAt" DATETIME NOT NULL,
    "userId" TEXT,
    CONSTRAINT "Attempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Attempt" ("endedAt", "id", "kind", "perSubject", "qualificationCode", "scoreOverall", "startedAt") SELECT "endedAt", "id", "kind", "perSubject", "qualificationCode", "scoreOverall", "startedAt" FROM "Attempt";
DROP TABLE "Attempt";
ALTER TABLE "new_Attempt" RENAME TO "Attempt";
CREATE INDEX "Attempt_startedAt_idx" ON "Attempt"("startedAt");
CREATE TABLE "new_DrillAnswer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "choiceId" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "latencyMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT,
    CONSTRAINT "DrillAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "DrillAnswer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DrillSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DrillAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_DrillAnswer" ("choiceId", "createdAt", "id", "isCorrect", "latencyMs", "questionId", "sessionId") SELECT "choiceId", "createdAt", "id", "isCorrect", "latencyMs", "questionId", "sessionId" FROM "DrillAnswer";
DROP TABLE "DrillAnswer";
ALTER TABLE "new_DrillAnswer" RENAME TO "DrillAnswer";
CREATE INDEX "DrillAnswer_sessionId_idx" ON "DrillAnswer"("sessionId");
CREATE INDEX "DrillAnswer_createdAt_idx" ON "DrillAnswer"("createdAt");
CREATE TABLE "new_DrillSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "qualificationCode" TEXT NOT NULL DEFAULT 'otsu4',
    "subject" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" DATETIME,
    "totalQuestions" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "userId" TEXT,
    CONSTRAINT "DrillSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_DrillSession" ("correctCount", "endedAt", "id", "startedAt", "subject", "totalQuestions") SELECT "correctCount", "endedAt", "id", "startedAt", "subject", "totalQuestions" FROM "DrillSession";
DROP TABLE "DrillSession";
ALTER TABLE "new_DrillSession" RENAME TO "DrillSession";
CREATE INDEX "DrillSession_startedAt_idx" ON "DrillSession"("startedAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserStat_userId_key" ON "UserStat"("userId");
