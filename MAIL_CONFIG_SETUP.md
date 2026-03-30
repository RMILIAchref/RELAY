# Relay Email & SMTP Configuration Setup

By default, Relay is set up to use **Resend** for blazing fast, reliable transactional emails (Client Invites, Delivery Notifications, Magic Links).

However, because Relay is an open-source, self-hosted framework, you may want to allow agency owners to configure their **own** email sending domains or standard SMTP servers (Gmail, Outlook, Amazon SES, SendGrid). 

Here is the architectural plan for supporting **"Bring Your Own SMTP"** via an Admin Settings page.

---

## 1. Database Schema Additions
To allow email configuration on a per-agency basis, we will add an `SmtpConfig` JSON or relational table attached to the `Agency` model in `schema.prisma`.

```prisma
model Agency {
  id              String      @id @default(uuid()) @db.Uuid
  // Existing fields...
  
  // New SMTP Fields
  smtpHost        String?
  smtpPort        Int?
  smtpUser        String?
  smtpPassword    String?
  smtpFromEmail   String?
}
```

## 2. Admin Settings Interface
We will build a new page at `app/admin/settings/email/page.tsx` that contains a form for the Agency owner to securely save these credentials.

**Fields:**
- **Host**: `smtp.gmail.com`
- **Port**: `587`
- **Username**: `hello@acme-agency.com`
- **Password**: `********` (Saved securely)
- **From Address**: `Acme Agency <hello@acme-agency.com>`

## 3. Dynamic Email Transporter
Instead of hardcoding `Resend` everywhere, we will create an abstraction layer `lib/email.ts` that checks if the Agency has configured custom SMTP credentials.

If they have custom credentials:
We spin up a dynamic `nodemailer` transport using their credentials.

If they don't have custom credentials:
We fallback to the global environment `RESEND_API_KEY` (the one in `.env.local`).

```typescript
import nodemailer from 'nodemailer';
import { Resend } from 'resend';

export async function sendRelayEmail(agencyId, to, subject, html) {
  const agency = await db.agency.findUnique({ where: { id: agencyId } });

  // 1. Check for Custom SMTP Settings
  if (agency?.smtpHost && agency?.smtpPassword) {
    const transporter = nodemailer.createTransport({
      host: agency.smtpHost,
      port: agency.smtpPort,
      secure: agency.smtpPort === 465,
      auth: {
        user: agency.smtpUser,
        pass: agency.smtpPassword,
      },
    });

    return transporter.sendMail({
      from: agency.smtpFromEmail,
      to,
      subject,
      html
    });
  }

  // 2. Fallback to global Resend Environment Key
  const resend = new Resend(process.env.RESEND_API_KEY);
  return resend.emails.send({
    from: 'hello@relay.app', // Global fallback
    to,
    subject,
    html
  });
}
```

## 4. NextAuth Custom Nodemailer Provider
For the actual login magic links, NextAuth natively supports Nodemailer. We can dynamically configure the provider settings in `auth.ts` by plucking the domain from the login request (`req.headers.host`), looking up the `Agency`, and feeding its SMTP credentials into NextAuth's `Nodemailer` provider.

---
### Summary
By implementing this phase, you get the absolute best of both worlds:
1. **Zero-Config Default**: The app runs perfectly out-of-the-box using the `.env.local` Resend key for developers.
2. **SaaS Agency Control**: For a deployed environment, Agencies can inject their own branded SMTP credentials without rebooting the server.
