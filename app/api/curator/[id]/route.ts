import { ApiError } from "@/lib/api";
import client from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  ctx: RouteContext<"/api/curator/[id]">,
) {
  const { id } = await ctx.params;

  if (!id) return ApiError("not found", 404);

  try {
    const result = await client.user.findUnique({
      where: {
        id: id,
      },
      select: { id: true, name: true, image: true, description: true },
    });

    if (!result) return ApiError("not found", 404);

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    console.error(error);

    return ApiError("Internal server error", 500);
  }
}
