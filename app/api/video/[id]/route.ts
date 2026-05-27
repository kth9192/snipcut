import { SessionData, sessionOptions } from '@/libs/server/auth';
import client from '@/libs/server/client';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getIronSession<SessionData>(await cookies(), sessionOptions);
  const { id } = await params;

  try {
    if (session) {
      await client.video.deleteMany({
        where: {
          id: Number(id),
        },
      });

      return NextResponse.json({ status: 200 });
    } else {
      return NextResponse.json({ result: 'session not exist' });
    }
  } catch (error) {
    throw error;
  }
}
