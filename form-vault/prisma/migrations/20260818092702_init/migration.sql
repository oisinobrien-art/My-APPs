-- CreateEnum
CREATE TYPE "SyncStatus" AS ENUM ('PENDING', 'SYNCING', 'READY', 'ERROR');

-- CreateEnum
CREATE TYPE "MatchSuggestionStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED');

-- CreateEnum
CREATE TYPE "SyncKind" AS ENUM ('FULL', 'INCREMENTAL');

-- CreateEnum
CREATE TYPE "SyncJobStatus" AS ENUM ('PENDING', 'RUNNING', 'DONE', 'ERROR');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "webflowAuthorizerEmail" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteConnection" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "webflowSiteId" TEXT NOT NULL,
    "siteName" TEXT NOT NULL,
    "siteShortName" TEXT,
    "workspaceId" TEXT,
    "colorHex" TEXT NOT NULL,
    "accessTokenEnc" TEXT NOT NULL,
    "refreshTokenEnc" TEXT,
    "tokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT NOT NULL,
    "syncStatus" "SyncStatus" NOT NULL DEFAULT 'PENDING',
    "lastSyncedAt" TIMESTAMP(3),
    "lastFullSyncAt" TIMESTAMP(3),
    "syncError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteConnection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CanonicalFormGroup" (
    "id" TEXT NOT NULL,
    "siteConnectionId" TEXT NOT NULL,
    "canonicalName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CanonicalFormGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Form" (
    "id" TEXT NOT NULL,
    "siteConnectionId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "fieldsSchema" JSONB NOT NULL,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "webflowCreatedOn" TIMESTAMP(3),
    "webflowUpdatedOn" TIMESTAMP(3),
    "canonicalGroupId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Form_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormMatchSuggestion" (
    "id" TEXT NOT NULL,
    "siteConnectionId" TEXT NOT NULL,
    "formAId" TEXT NOT NULL,
    "formBId" TEXT NOT NULL,
    "similarity" DOUBLE PRECISION NOT NULL,
    "status" "MatchSuggestionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "FormMatchSuggestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "siteConnectionId" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "message" TEXT,
    "dataJson" JSONB NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SyncJob" (
    "id" TEXT NOT NULL,
    "siteConnectionId" TEXT NOT NULL,
    "kind" "SyncKind" NOT NULL,
    "status" "SyncJobStatus" NOT NULL DEFAULT 'PENDING',
    "cursorOffset" INTEGER NOT NULL DEFAULT 0,
    "submissionsSynced" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SyncJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_webflowAuthorizerEmail_key" ON "User"("webflowAuthorizerEmail");

-- CreateIndex
CREATE INDEX "SiteConnection_userId_idx" ON "SiteConnection"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SiteConnection_userId_webflowSiteId_key" ON "SiteConnection"("userId", "webflowSiteId");

-- CreateIndex
CREATE INDEX "CanonicalFormGroup_siteConnectionId_idx" ON "CanonicalFormGroup"("siteConnectionId");

-- CreateIndex
CREATE INDEX "Form_siteConnectionId_idx" ON "Form"("siteConnectionId");

-- CreateIndex
CREATE INDEX "Form_canonicalGroupId_idx" ON "Form"("canonicalGroupId");

-- CreateIndex
CREATE INDEX "FormMatchSuggestion_siteConnectionId_status_idx" ON "FormMatchSuggestion"("siteConnectionId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "FormMatchSuggestion_formAId_formBId_key" ON "FormMatchSuggestion"("formAId", "formBId");

-- CreateIndex
CREATE INDEX "Submission_siteConnectionId_submittedAt_idx" ON "Submission"("siteConnectionId", "submittedAt");

-- CreateIndex
CREATE INDEX "Submission_formId_idx" ON "Submission"("formId");

-- CreateIndex
CREATE INDEX "SyncJob_siteConnectionId_status_idx" ON "SyncJob"("siteConnectionId", "status");

-- AddForeignKey
ALTER TABLE "SiteConnection" ADD CONSTRAINT "SiteConnection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CanonicalFormGroup" ADD CONSTRAINT "CanonicalFormGroup_siteConnectionId_fkey" FOREIGN KEY ("siteConnectionId") REFERENCES "SiteConnection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Form" ADD CONSTRAINT "Form_siteConnectionId_fkey" FOREIGN KEY ("siteConnectionId") REFERENCES "SiteConnection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Form" ADD CONSTRAINT "Form_canonicalGroupId_fkey" FOREIGN KEY ("canonicalGroupId") REFERENCES "CanonicalFormGroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormMatchSuggestion" ADD CONSTRAINT "FormMatchSuggestion_siteConnectionId_fkey" FOREIGN KEY ("siteConnectionId") REFERENCES "SiteConnection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormMatchSuggestion" ADD CONSTRAINT "FormMatchSuggestion_formAId_fkey" FOREIGN KEY ("formAId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormMatchSuggestion" ADD CONSTRAINT "FormMatchSuggestion_formBId_fkey" FOREIGN KEY ("formBId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_siteConnectionId_fkey" FOREIGN KEY ("siteConnectionId") REFERENCES "SiteConnection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SyncJob" ADD CONSTRAINT "SyncJob_siteConnectionId_fkey" FOREIGN KEY ("siteConnectionId") REFERENCES "SiteConnection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
