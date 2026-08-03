import { z } from "zod";

export interface Video {
  id: number;
  videoId: string | null;
  name: string;
  createAt: Date;
  startAt: number;
  endAt: number;
  videoUrl: string;
  isPublic: boolean;
}

export interface ClipAuthor {
  id: string;
  name: string;
}

export interface PublicClip extends Video {
  user: ClipAuthor;
}

// 클립 생성 요청 — API 경계 런타임 검증 + 타입 추론(단일 소스)
export const videoRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    startAt: z.number().nonnegative(),
    endAt: z.number().positive(),
    videoUrl: z.url(),
  })
  .refine((v) => v.endAt > v.startAt, {
    message: "endAt must be greater than startAt",
    path: ["endAt"],
  });

export type VideoRequest = z.infer<typeof videoRequestSchema>;

// 공개 토글 요청
export const videoPatchSchema = z.object({ isPublic: z.boolean() });
