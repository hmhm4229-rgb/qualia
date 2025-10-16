/*
  Warnings:

  - You are about to drop the column `qualificationId` on the `MockSession` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `MockSession` table without a default value. This is not possible if the table is not empty.
  - Made the column `userId` on table `MockSession` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MockSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "qualificationCode" TEXT NOT NULL DEFAULT 'otsu4',
    "questionIds" TEXT NOT NULL DEFAULT '',
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" DATETIME,
    "durationSec" INTEGER NOT NULL DEFAULT 2700,
    "scoreOverall" INTEGER,
    "perSubjectJson" TEXT,
    "flaggedSubjects" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MockSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_MockSession" ("createdAt", "durationSec", "endedAt", "flaggedSubjects", "id", "perSubjectJson", "qualificationCode", "scoreOverall", "startedAt", "userId") SELECT "createdAt", coalesce("durationSec", 2700) AS "durationSec", "endedAt", "flaggedSubjects", "id", "perSubjectJson", "qualificationCode", "scoreOverall", "startedAt", "userId" FROM "MockSession";
DROP TABLE "MockSession";
ALTER TABLE "new_MockSession" RENAME TO "MockSession";
CREATE INDEX "MockSession_userId_startedAt_idx" ON "MockSession"("userId", "startedAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
