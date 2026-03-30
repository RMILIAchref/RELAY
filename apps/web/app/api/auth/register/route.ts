import { NextResponse } from 'next/server';
import { adminPrisma } from '@relay/db';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function POST(req: Request) {
  try {
    const { agencyName, agencySlug, ownerName, email } = await req.json();

    // --- Validation ---
    if (!agencyName || !agencySlug || !ownerName || !email) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 }
      );
    }

    const slug = slugify(agencySlug);
    if (!slug) {
      return NextResponse.json(
        { error: 'Invalid agency slug.' },
        { status: 400 }
      );
    }

    // Check for duplicate slug
    const existingAgency = await adminPrisma.agency.findUnique({
      where: { slug },
    });
    if (existingAgency) {
      return NextResponse.json(
        { error: 'This agency slug is already taken. Please choose a different one.' },
        { status: 409 }
      );
    }

    // Check for duplicate email
    const existingUser = await adminPrisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    }

    // --- Create User, Agency, and Member in a transaction ---
    await adminPrisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: ownerName,
          email,
          emailVerified: new Date(), // Auto-verify for now (no email flow yet)
        },
      });

      const agency = await tx.agency.create({
        data: {
          name: agencyName,
          slug,
          plan: 'free',
        },
      });

      await tx.member.create({
        data: {
          userId: user.id,
          agencyId: agency.id,
          role: 'owner',
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[register] Error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
