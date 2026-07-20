import { auth } from '@/lib/auth';
import client from '@/lib/db';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { ApiError } from '@/lib/api';

export async function DELETE() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return ApiError('session not exist', 401);
  }

  try {
    await client.user.delete({
      where: { id: session.user.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return ApiError('Internal server error', 500);
  }
}
