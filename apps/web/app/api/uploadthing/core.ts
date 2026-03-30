import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/auth";

const f = createUploadthing();

export const ourFileRouter = {
  deliverableUploader: f({ 
    pdf: { maxFileSize: "64MB" }, 
    image: { maxFileSize: "16MB" }, 
    "application/zip": { maxFileSize: "256MB" } 
  })
    .middleware(async ({ req }) => {
      const session = await auth();
      if (!session || !session.user?.id) throw new UploadThingError("Unauthorized");
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, fileUrl: file.url, fileName: file.name };
    }),
  logoUploader: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 }
  })
    .middleware(async ({ req }) => {
      const session = await auth();
      if (!session || !session.user?.id) throw new UploadThingError("Unauthorized");
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { uploadedBy: metadata.userId, fileUrl: file.url };
    })
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
