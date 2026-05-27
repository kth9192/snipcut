import { VideoRequest } from '@/app/interface/video';
import { auth } from '@/libs/server/auth';
import client from '@/libs/server/client';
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
    throw error;
  }
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return NextResponse.json({ result: 'session not exist' }, { status: 401 });
  }

  try {
    const tmp: { data: VideoRequest } = await req.json();

    const createVideo = await client.video.create({
      data: {
        name: tmp.data.name,
        startAt: tmp.data.startAt,
        endAt: tmp.data.endAt,
        videoUrl: tmp.data.videoUrl,
        user: {
          connect: { id: session.user.id },
        },
      },
    });

    console.log(createVideo);
    return NextResponse.json({});
  } catch (error) {
    throw error;
  }
}
