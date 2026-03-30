-- AlterTable
ALTER TABLE "activity_log" ALTER COLUMN "actor_id" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "agencies" ADD COLUMN     "resend_api_key" TEXT,
ADD COLUMN     "smtp_from_email" TEXT,
ADD COLUMN     "smtp_host" TEXT,
ADD COLUMN     "smtp_password" TEXT,
ADD COLUMN     "smtp_port" INTEGER,
ADD COLUMN     "smtp_user" TEXT;

-- AlterTable
ALTER TABLE "deliverables" ALTER COLUMN "uploaded_by" SET DATA TYPE TEXT,
ALTER COLUMN "approved_by" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "documents" ALTER COLUMN "signed_by" SET DATA TYPE TEXT;

-- CreateTable
CREATE TABLE "messages" (
    "id" UUID NOT NULL,
    "workspace_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "author_type" TEXT NOT NULL,
    "is_meeting_card" BOOLEAN NOT NULL DEFAULT false,
    "meeting_url" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
