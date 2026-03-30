import { adminPrisma } from "@relay/db";
import { Resend } from "resend";
import nodemailer from "nodemailer";

interface SendEmailOutput {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * sendRelayEmail
 * Dispatches an email using the agency's custom SMTP or custom Resend API Key.
 * If the agency has no custom config, it falls back to the system environment RESEND_API_KEY.
 */
export async function sendRelayEmail({
  agencyId,
  to,
  subject,
  html,
}: {
  agencyId: string;
  to: string;
  subject: string;
  html: string;
}): Promise<SendEmailOutput> {
  const agency = await adminPrisma.agency.findUnique({
    where: { id: agencyId },
    select: { 
      resendApiKey: true,
      smtpHost: true,
      smtpPort: true,
      smtpUser: true,
      smtpPassword: true,
      smtpFromEmail: true
    }
  });

  // 1. Custom SMTP configuration
  if (agency?.smtpHost && agency?.smtpPassword) {
    try {
      const transporter = nodemailer.createTransport({
        host: agency.smtpHost as string,
        port: agency.smtpPort || 587,
        secure: agency.smtpPort === 465,
        auth: {
          user: agency.smtpUser as string,
          pass: agency.smtpPassword as string,
        },
      });

      const info = await transporter.sendMail({
        from: agency.smtpFromEmail || `"Relay" <hello@relay.app>`,
        to,
        subject,
        html,
      });

      return { success: true, messageId: info.messageId };
    } catch (err: any) {
      console.error("Custom SMTP Error:", err);
      return { success: false, error: err.message };
    }
  }

  // 2. Custom Resend API Key
  if (agency?.resendApiKey) {
    try {
      const resend = new Resend(agency.resendApiKey);
      const { data, error } = await resend.emails.send({
        from: agency.smtpFromEmail || "hello@relay.app",
        to,
        subject,
        html,
      });

      if (error) return { success: false, error: error.message };
      return { success: true, messageId: data?.id };
    } catch (err: any) {
      console.error("Custom Resend Error:", err);
      return { success: false, error: err.message };
    }
  }

  // 3. System Fallback Environment Map
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { data, error } = await resend.emails.send({
        // For system fallbacks, ensure the domain is verified on Resend
        from: "Acme Agency <onboarding@resend.dev>", 
        to,
        subject,
        html,
      });

      if (error) return { success: false, error: error.message };
      return { success: true, messageId: data?.id };
    } catch (err: any) {
      console.error("System Resend Error:", err);
      return { success: false, error: err.message };
    }
  }

  return { success: false, error: "No email configuration found for agency or system." };
}
