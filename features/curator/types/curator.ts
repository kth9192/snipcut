import z from "zod";

export interface CuratorProfile {
  id: string;
  name: string;
  image?: string | null;
  description?: string | null;
}

const curatorProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.url().nullish(),
  description: z.string().nullish(),
});

export const parseCuratorProfile = (raw: unknown): CuratorProfile =>
  curatorProfileSchema.parse(raw);
