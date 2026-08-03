import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { anonymous } from "better-auth/plugins";
import { APP_URL } from "./appUrl";
import client from "./db";

export const auth = betterAuth({
  user: {
    additionalFields: {
      description: {
        type: "string",
        required: false,
      },
    },
  },
  database: prismaAdapter(client, {
    provider: "postgresql",
  }),
  plugins: [
    anonymous({
      generateName: () => {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        return `Anonymous ${randomNum}`;
      },
    }),
  ],
  secret: process.env.BETTER_AUTH_SECRET,
  // auth 서버가 같은 앱 안에 있으므로 앱 주소와 항상 같다 → `lib/appUrl.ts` 단일 소스.
  // 별도 `BETTER_AUTH_URL`을 두면 도메인 변경 때 한쪽만 갱신되는 사고가 난다.
  baseURL: APP_URL,
  advanced: {
    ipAddress: {
      disableIpTracking: true,
    },
  },
});
