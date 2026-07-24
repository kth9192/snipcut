import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { anonymous } from "better-auth/plugins";
import client from "./db";

export const auth = betterAuth({
  user: {
    additionalFields: {
      description: {
        type: "string",
      },
    },
  },
  database: prismaAdapter(client, {
    provider: "postgresql",
  }),
  plugins: [anonymous()],
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  advanced: {
    ipAddress: {
      disableIpTracking: true,
    },
  },
});
