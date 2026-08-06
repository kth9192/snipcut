import { extractVideoId } from "@/lib/youtube";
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
    videoUrl: z
      .url({ error: "영상을 먼저 불러와 주세요" })
      .refine((url) => extractVideoId(url) !== null, {
        error: "영상 하나를 지정하는 유튜브 주소를 넣어주세요",
      }),
  })
  .refine((v) => v.endAt > v.startAt, {
    error: "endAt must be greater than startAt",
    path: ["endAt"],
  });

export type VideoRequest = z.infer<typeof videoRequestSchema>;

// 공개 토글 요청
export const videoPatchSchema = z.object({ isPublic: z.boolean() });

export const ExploreQuerySchema = z.object({
  curatorId: z.string().optional(),
  title: z.string().trim().min(1).max(100).optional(),
});

export type ExploreQuery = z.infer<typeof ExploreQuerySchema>;
