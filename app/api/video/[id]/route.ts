import { z } from "zod";
import { auth } from "@/lib/auth";
import { videoPatchSchema } from "@/features/video/types/video";
import client from "@/lib/db";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const { id } = await ctx.params;
  const numId = Number(id);

  if (Number.isNaN(numId))
    return NextResponse.json({ result: "not found" }, { status: 404 });

  try {
    const result = await client.video.findFirst({
      where: {
        id: numId,
        isPublic: true,
      },
    });

    if (!result)
      return NextResponse.json({ result: "not found" }, { status: 404 });

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const sessionInfo = await auth.api.getSession({ headers: await headers() });

  if (!sessionInfo || !sessionInfo.user)
    return NextResponse.json({ result: "sessison not exist" }, { status: 401 });

  const { id } = await ctx.params;
  const numId = Number(id);

  if (Number.isNaN(numId) || numId <= 0)
    return NextResponse.json({ result: "not found" }, { status: 404 });

  const parsed = videoPatchSchema.safeParse(await req.json());

  if (!parsed.success)
    return NextResponse.json(
      { error: z.flattenError(parsed.error) },
      { status: 400 },
    );

  const { isPublic } = parsed.data;

  try {
    const result = await client.video.update({
      where: { id: numId, userId: sessionInfo.user.id },
      data: { isPublic },
    });

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/video/[id]">,
) {
  const session = await auth.api.getSession({ headers: await headers() });
  const { id } = await ctx.params;

  if (!session?.user) {
    return NextResponse.json({ result: "session not exist" }, { status: 401 });
  }

  try {
    await client.video.delete({
      where: { id: Number(id), userId: session.user.id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
