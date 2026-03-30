"use server";
import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function updateEmailSettings(formData: FormData) {
  const session = await auth();
  const agencyId = (session?.user as any)?.memberships?.[0]?.agencyId;
  
  if (!agencyId) throw new Error("Unauthorized");

  const provider = formData.get("provider") as string;
  const smtpFromEmail = formData.get("smtpFromEmail") as string;

  let updateData: any = { smtpFromEmail: smtpFromEmail || null };

  if (provider === "system") {
    // Clear all custom config to fallback to system
    updateData = { 
      ...updateData, 
      resendApiKey: null, 
      smtpHost: null, 
      smtpPort: null, 
      smtpUser: null, 
      smtpPassword: null 
    };
  } else if (provider === "resend") {
    // Save Custom Resend Key
    updateData = { 
      ...updateData, 
      resendApiKey: formData.get("resendApiKey"), 
      smtpHost: null, 
      smtpPort: null, 
      smtpUser: null, 
      smtpPassword: null 
    };
  } else if (provider === "smtp") {
    // Save Custom SMTP
    updateData = {
      ...updateData,
      resendApiKey: null,
      smtpHost: formData.get("smtpHost"),
      smtpPort: parseInt(formData.get("smtpPort") as string, 10) || 587,
      smtpUser: formData.get("smtpUser"),
    };
    
    // Only update password if a new one is provided
    const pass = formData.get("smtpPassword");
    if (pass && typeof pass === "string" && pass.trim() !== "") {
      updateData.smtpPassword = pass;
    }
  }

  await adminPrisma.agency.update({
    where: { id: agencyId },
    data: updateData
  });

  revalidatePath("/admin/settings");
}
