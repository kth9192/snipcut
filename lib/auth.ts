import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { anonymous } from "better-auth/plugins";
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
  baseURL: process.env.BETTER_AUTH_URL,
  advanced: {
    ipAddress: {
      disableIpTracking: true,
    },
  },
});
