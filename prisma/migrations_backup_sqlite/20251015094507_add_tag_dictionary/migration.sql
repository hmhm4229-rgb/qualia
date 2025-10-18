-- CreateTable
CREATE TABLE "TagDictionary" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "subjectKey" TEXT NOT NULL,
    "canonicalTag" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "sortIndex" INTEGER NOT NULL DEFAULT 1000,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "TagDictionary_userId_subjectKey_sortIndex_idx" ON "TagDictionary"("userId", "subjectKey", "sortIndex");

-- CreateIndex
CREATE UNIQUE INDEX "TagDictionary_userId_subjectKey_canonicalTag_key" ON "TagDictionary"("userId", "subjectKey", "canonicalTag");
