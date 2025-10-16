-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Question" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "qualificationId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "stem" TEXT NOT NULL,
    "explanation" TEXT,
    "difficulty" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "tags" TEXT NOT NULL DEFAULT '',
    "checksum" TEXT,
    "duplicateOfId" TEXT,
    "createdBy" TEXT,
    "dataset" TEXT,
    "qualificationCode" TEXT NOT NULL DEFAULT 'otsu4',
    "examKey" TEXT,
    "lang" TEXT NOT NULL DEFAULT 'ja',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "examSlug" TEXT NOT NULL DEFAULT 'otsu4',
    "subjectCode" TEXT,
    CONSTRAINT "Question_qualificationId_fkey" FOREIGN KEY ("qualificationId") REFERENCES "Qualification" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Question_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Question_duplicateOfId_fkey" FOREIGN KEY ("duplicateOfId") REFERENCES "Question" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);
INSERT INTO "new_Question" ("checksum", "createdAt", "createdBy", "dataset", "difficulty", "duplicateOfId", "examKey", "explanation", "id", "isActive", "lang", "qualificationCode", "qualificationId", "slug", "status", "stem", "subjectId", "tags", "updatedAt") SELECT "checksum", "createdAt", "createdBy", "dataset", "difficulty", "duplicateOfId", "examKey", "explanation", "id", "isActive", "lang", "qualificationCode", "qualificationId", "slug", "status", "stem", "subjectId", "tags", "updatedAt" FROM "Question";
DROP TABLE "Question";
ALTER TABLE "new_Question" RENAME TO "Question";
CREATE UNIQUE INDEX "Question_slug_key" ON "Question"("slug");
CREATE INDEX "Question_subjectId_idx" ON "Question"("subjectId");
CREATE INDEX "Question_status_updatedAt_idx" ON "Question"("status", "updatedAt");
CREATE INDEX "Question_checksum_idx" ON "Question"("checksum");
CREATE INDEX "Question_qualificationCode_subjectId_idx" ON "Question"("qualificationCode", "subjectId");
CREATE INDEX "Question_examKey_lang_isActive_idx" ON "Question"("examKey", "lang", "isActive");
CREATE INDEX "Question_examSlug_subjectCode_idx" ON "Question"("examSlug", "subjectCode");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
