import { NextResponse } from 'next/server';
import { adminPrisma } from '@relay/db';
import { auth } from '@/auth';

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
    const session = await auth();
    // Validate the user is authenticated
    if (!session?.user?.id) {
       return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const { agencyName, agencySlug } = await req.json();

    if (!agencyName || !agencySlug) {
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

    // Check if member already exists (prevent duplicate agency creation if already onboarded)
    const existingMember = await adminPrisma.member.findFirst({
        where: { userId: session.user.id }
    });
    if (existingMember) {
        return NextResponse.json(
            { error: 'You already belong to an agency.' },
            { status: 400 }
        );
    }

    // --- Create Agency and Member in a transaction using the logged-in user's ID ---
    await adminPrisma.$transaction(async (tx) => {
      const agency = await tx.agency.create({
        data: {
          name: agencyName,
          slug,
          plan: 'free',
        },
      });

      await tx.member.create({
        data: {
          userId: session.user?.id as string,
          agencyId: agency.id,
          role: 'owner',
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[onboarding] Error:', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
