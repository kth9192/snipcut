import { auth } from '@/lib/auth';
import client from '@/lib/db';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

export async function DELETE() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ result: 'session not exist' }, { status: 401 });
  }

  try {
    await client.user.delete({
      where: { id: session.user.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    throw error;
  }
}
