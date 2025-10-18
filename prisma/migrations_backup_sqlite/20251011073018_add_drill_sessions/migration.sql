-- CreateTable
CREATE TABLE "DrillSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "subject" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" DATETIME,
    "totalQuestions" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "DrillAnswer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "choiceId" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,
    "latencyMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DrillAnswer_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DrillSession" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DrillAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "DrillSession_startedAt_idx" ON "DrillSession"("startedAt");

-- CreateIndex
CREATE INDEX "DrillAnswer_sessionId_idx" ON "DrillAnswer"("sessionId");

-- CreateIndex
CREATE INDEX "DrillAnswer_createdAt_idx" ON "DrillAnswer"("createdAt");
