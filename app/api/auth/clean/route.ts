import { auth } from '@/libs/server/auth';
import client from '@/libs/server/client';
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

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.error(error);
    throw error;
  }
}
