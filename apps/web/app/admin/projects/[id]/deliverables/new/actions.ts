"use server";

import { adminPrisma } from "@relay/db";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createDeliverable(projectId: string, workspaceId: string, title: string, type: string, fileUrl: string | null, linkUrl: string | null) {
  const session = await auth();
  const userId = (session?.user as { id?: string })?.id;

  if (!userId) throw new Error("Unauthorized");

  await adminPrisma.deliverable.create({
    data: {
      title,
      type,
      fileUrl,
      linkUrl,
      projectId,
      workspaceId,
      status: "pending",
      uploadedBy: userId
    }
  });

  const workspace = await adminPrisma.workspace.findUnique({
    where: { id: workspaceId },
    include: { agency: true, clients: true }
  });

  if (workspace && workspace.clients.length > 0) {
    const isDev = process.env.NODE_ENV !== "production";
    const baseDomain = isDev ? "localhost:3000" : "relay.app";
    const protocol = isDev ? "http://" : "https://";

    const portalBaseUrl = workspace.customDomain 
      ? `https://${workspace.customDomain}`
      : `${protocol}${workspace.slug}.${workspace.agency?.slug}.${baseDomain}`;

    const deliverableLink = `${portalBaseUrl}/projects/${projectId}`;

    const { sendRelayEmail } = await import("@/lib/email");

    for (const client of workspace.clients) {
      await sendRelayEmail({
        agencyId: workspace.agencyId,
        to: client.email,
        subject: `New Deliverable Ready: ${title}`,
        html: `
          <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #0f172a;">Hi ${client.name},</h2>
            <p>A new deliverable (<strong>${title}</strong>) has been uploaded for your review.</p>
            <p>Please click the button below to log into your portal and view the asset.</p>
            <br/>
            <table width="100%" border="0" cellspacing="0" cellpadding="0">
              <tr>
                <td>
                  <a href="${deliverableLink}" style="display:inline-block;background:#0f172a;color:#ffffff;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold;font-size:15px;">
                    Review Deliverable &rarr;
                  </a>
                </td>
              </tr>
            </table>
          </div>
        `
      });
    }
  }

  revalidatePath("/", "layout");
  redirect(`/projects/${projectId}`);
}
