import z from "zod";

export interface InfluenceProfile {
  id: string;
  name: string;
  image?: string | null;
}

const influenceProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.url().nullish(),
});

export const createInfluenceProfile = (raw: unknown): InfluenceProfile =>
  influenceProfileSchema.parse(raw);
