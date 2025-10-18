/*
  Warnings:

  - You are about to drop the `ExplanationFeedback` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `chosenLabel` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `draftText` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `hash` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `qualityScore` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `reviewedBy` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `sourceModel` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `tokens` on the `ExplanationDraft` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `ExplanationDraft` table. All the data in the column will be lost.
  - Added the required column `draftMd` to the `ExplanationDraft` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `ExplanationDraft` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "ExplanationFeedback_userId_createdAt_idx";

-- DropIndex
DROP INDEX "ExplanationFeedback_draftId_createdAt_idx";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "ExplanationFeedback";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ExplanationDraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "questionId" TEXT NOT NULL,
    "createdBy" TEXT,
    "status" TEXT NOT NULL,
    "model" TEXT,
    "prompt" TEXT,
    "draftMd" TEXT NOT NULL,
    "reviewerId" TEXT,
    "reviewedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ExplanationDraft_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_ExplanationDraft" ("createdAt", "id", "questionId", "reviewedAt", "status") SELECT "createdAt", "id", "questionId", "reviewedAt", "status" FROM "ExplanationDraft";
DROP TABLE "ExplanationDraft";
ALTER TABLE "new_ExplanationDraft" RENAME TO "ExplanationDraft";
CREATE INDEX "ExplanationDraft_questionId_status_idx" ON "ExplanationDraft"("questionId", "status");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
