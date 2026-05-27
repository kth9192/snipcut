import { auth } from '@/libs/server/auth';
import client from '@/libs/server/client';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  const { id } = await params;

  if (!session?.user) {
    return NextResponse.json({ result: 'session not exist' }, { status: 401 });
  }

  try {
    await client.video.deleteMany({
      where: { id: Number(id) },
    });
    return NextResponse.json({ status: 200 });
  } catch (error) {
    throw error;
  }
}
