-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SrsState" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "ease" REAL NOT NULL DEFAULT 2.3,
    "intervalDays" REAL NOT NULL DEFAULT 0,
    "repetitions" INTEGER NOT NULL DEFAULT 0,
    "dueAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastResult" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SrsState_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SrsState_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_SrsState" ("id", "userId", "questionId", "ease", "intervalDays", "repetitions", "dueAt", "lastResult", "createdAt", "updatedAt")
SELECT "id", "userId", "questionId", "ease", CAST("intervalDays" AS REAL), "repetitions", COALESCE("dueAt", CURRENT_TIMESTAMP), "lastResult", "createdAt", "updatedAt" FROM "SrsState";
DROP TABLE "SrsState";
ALTER TABLE "new_SrsState" RENAME TO "SrsState";
CREATE INDEX "SrsState_userId_dueAt_idx" ON "SrsState"("userId", "dueAt");
CREATE UNIQUE INDEX "SrsState_userId_questionId_key" ON "SrsState"("userId", "questionId");
PRAGMA foreign_keys=ON;
