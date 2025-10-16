-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MissionProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "completedQuestions" INTEGER NOT NULL DEFAULT 0,
    "minutes" INTEGER NOT NULL DEFAULT 0,
    "targetQuestionsPerDay" INTEGER,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MissionProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_MissionProgress" ("completedQuestions", "createdAt", "date", "id", "minutes", "updatedAt", "userId") SELECT "completedQuestions", "createdAt", "date", "id", "minutes", "updatedAt", "userId" FROM "MissionProgress";
DROP TABLE "MissionProgress";
ALTER TABLE "new_MissionProgress" RENAME TO "MissionProgress";
CREATE INDEX "MissionProgress_userId_date_idx" ON "MissionProgress"("userId", "date");
CREATE UNIQUE INDEX "MissionProgress_userId_date_key" ON "MissionProgress"("userId", "date");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
