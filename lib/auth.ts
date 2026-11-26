import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { anonymous } from "better-auth/plugins";
import { APP_URL } from "./app-url";
import client from "./db";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { ProfileUpdateSchema } from "@/features/auth/types/profile";

// 랜덤 사용자 이름 생성
const generateAnonName = () =>
  `Anonymous ${Math.floor(1000 + Math.random() * 9000)}`;

export const auth = betterAuth({
  // better-auth 기본값은 7일인데 TTL 정리 기준과 처리방침은 30일이다 —
  // 그대로 두면 **정체성이 정책보다 23일 먼저 죽는다**(쿠키가 사라지면 익명은
  // 그 계정으로 못 돌아온다). 30일 쪽으로 맞춘다. `INACTIVE_DAYS`와 같은 값이지만
  // 서로 다른 것을 재는 수치라(세션 수명 vs 계정 미활동) 상수를 공유하지 않는다.

  session: { expiresIn: 60 * 60 * 24 * 30 },
  rateLimit: {
    enabled:
      process.env.NODE_ENV === "production" &&
      process.env.DISABLED_RATE_LIMIT !== "1",
    customRules: {
      "/sign-in/anonymous": { window: 60, max: 5 },
      "/update-user": { window: 60, max: 10 },
    },
  },
  disabledPaths: [
    "/link-social",
    "/unlink-account",
    "/get-access-token",
    "/refresh-token",
    "/account-info",
    "/list-accounts",
  ],
  account: { encryptOAuthTokens: true },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/update-user") return;

      const result = ProfileUpdateSchema.safeParse(ctx.body);

      if (!result.success) {
        throw APIError.fromStatus("BAD_REQUEST", {
          message: result.error.issues[0]?.message ?? "입력값을 확인해주세요",
        });
      }

      return { context: { body: result.data } };
    }),
  },
  user: {
    // 기본 유저 객체에  추가필드 생성
    additionalFields: {
      description: {
        type: "string",
        required: false,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      disableDefaultScope: true, // 기본 구글 유저정보 버림
      scope: ["openid", "email"], // 필요한 유저정보만 정의
      mapProfileToUser: () => ({ name: generateAnonName() }), // 구글 이름을 버려서 신규 생성 떄 새로 만들어줌
    },
  },
  database: prismaAdapter(client, {
    provider: "postgresql",
  }),
  databaseHooks: {
    session: {
      create: {
        before: async (session) => ({
          data: { ...session, ipAddress: "" },
        }),
      },
    },
  },
  plugins: [
    anonymous({
      generateName: generateAnonName,
      disableDeleteAnonymousUser: true, // 기본 삭제 기능 끔
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        const anonId = anonymousUser.user.id;
        const newId = newUser.user.id;

        /** 플러그인은 훅 뒤에 이 가드를 침.
         * 삭제를 여길 옮기면서 보호가 불가능해져 가져왔다.
         * 빼면 승격 대상과 방금 로그인한 계정이 같을 때 그 계정을 그대로 지우고 클립까지 cascade로 날리게 된다.
         * 1.6.25 기준
         */
        if (!newId || newId === anonId) return;
        if ((newUser.user as { isAnonymous?: boolean | null }).isAnonymous)
          return;

        await client.$transaction(async (tx) => {
          await tx.video.updateMany({
            where: { userId: anonId },
            data: { userId: newId },
          });

          const anonIds = (
            await tx.like.findMany({
              where: { userId: anonId },
              select: { videoId: true },
            })
          ).map((r) => r.videoId);

          if (anonIds.length) {
            await tx.like.deleteMany({ where: { userId: anonId } });
            await tx.like.createMany({
              data: anonIds.map((videoId) => ({ videoId, userId: newId })),
              skipDuplicates: true,
            });

            const counts = await tx.like.groupBy({
              by: ["videoId"],
              where: { videoId: { in: anonIds } },
              _count: { _all: true },
            });
            const byId = new Map(
              counts.map((count) => [count.videoId, count._count._all]),
            );
            for (const id of anonIds)
              await tx.video.update({
                where: { id },
                data: { likeCount: byId.get(id) ?? 0 },
              });
          }

          const marked = (
            await tx.bookmark.findMany({
              where: { userId: anonId },
              select: { videoId: true },
            })
          ).map((r) => r.videoId);

          if (marked.length) {
            await tx.bookmark.deleteMany({
              where: { userId: anonId },
            });
            await tx.bookmark.createMany({
              data: marked.map((videoId) => ({ videoId, userId: newId })),
              skipDuplicates: true,
            });
          }

          await tx.user.delete({ where: { id: anonId } });
        });
      },
    }),
  ],
  secret: process.env.BETTER_AUTH_SECRET,
  // auth 서버가 같은 앱 안에 있으므로 앱 주소와 항상 같다 → `lib/app-url.ts` 단일 소스.
  // 별도 `BETTER_AUTH_URL`을 두면 도메인 변경 때 한쪽만 갱신되는 사고가 난다.
  baseURL: APP_URL,
  advanced: {
    ipAddress: {
      ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"],
    },
  },
});
