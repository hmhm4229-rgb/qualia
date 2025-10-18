-- CreateTable
CREATE TABLE "ExplanationDraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "questionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "chosenLabel" TEXT NOT NULL,
    "draftText" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "sourceModel" TEXT,
    "tokens" INTEGER,
    "qualityScore" INTEGER,
    "hash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedBy" TEXT,
    "reviewedAt" DATETIME,
    CONSTRAINT "ExplanationDraft_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExplanationDraft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExplanationFeedback" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "draftId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExplanationFeedback_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "ExplanationDraft" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExplanationFeedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ExplanationDraft_hash_key" ON "ExplanationDraft"("hash");

-- CreateIndex
CREATE INDEX "ExplanationDraft_userId_createdAt_idx" ON "ExplanationDraft"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ExplanationDraft_questionId_status_createdAt_idx" ON "ExplanationDraft"("questionId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "ExplanationFeedback_draftId_createdAt_idx" ON "ExplanationFeedback"("draftId", "createdAt");

-- CreateIndex
CREATE INDEX "ExplanationFeedback_userId_createdAt_idx" ON "ExplanationFeedback"("userId", "createdAt");
