import { z } from 'zod';
import { videoRequestSchema } from '@/features/video/types/video';
import { auth } from '@/lib/auth';
import client from '@/lib/db';
import { extractVideoId } from '@/lib/youtube';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ result: 'session not exist' }, { status: 401 });
  }

  try {
    const videoList = await client.video.findMany({
      where: { userId: session.user.id },
    });
    return NextResponse.json({ data: videoList });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ result: 'session not exist' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = videoRequestSchema.safeParse(body?.data);

    if (!parsed.success) {
      return NextResponse.json(
        { error: z.flattenError(parsed.error) },
        { status: 400 },
      );
    }

    const { name, startAt, endAt, videoUrl } = parsed.data;

    await client.video.create({
      data: {
        name,
        startAt,
        endAt,
        videoUrl,
        videoId: extractVideoId(videoUrl),
        user: {
          connect: { id: session.user.id },
        },
      },
    });

    return NextResponse.json({});
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
