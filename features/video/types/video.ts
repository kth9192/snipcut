import { extractYoutubeId } from "@/lib/youtube";
import { z } from "zod";

export interface Video {
  id: number;
  youtubeId: string | null;
  name: string;
  createAt: Date;
  startAt: number;
  endAt: number;
  videoUrl: string;
  isPublic: boolean;
  likeCount: number;
}

export interface ClipAuthor {
  id: string;
  name: string;
}

export interface PublicClip extends Video {
  user: ClipAuthor;
  isLiked: boolean;
}

// 상세 조회에만 실리는 필드 — 진입 표면이 `/clip/[id]` 전용이라 목록은 이 값을
// 만들지 않는다. PublicClip에 optional로 얹으면 공용 타입이 못 지킬 약속을 한다.
export interface ClipDetail extends PublicClip {
  isBookmarked: boolean;
}

// 클립 생성 요청 — API 경계 런타임 검증 + 타입 추론(단일 소스)
export const VideoRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    startAt: z.number().nonnegative(),
    endAt: z.number().positive(),
    videoUrl: z
      .url({ error: "영상을 먼저 불러와 주세요" })
      .refine((url) => extractYoutubeId(url) !== null, {
        error: "영상 하나를 지정하는 유튜브 주소를 넣어주세요",
      }),
  })
  .refine((v) => v.endAt > v.startAt, {
    error: "endAt must be greater than startAt",
    path: ["endAt"],
  });

export type VideoRequest = z.infer<typeof VideoRequestSchema>;

// 공개 토글 요청
export const VideoPatchSchema = z.object({ isPublic: z.boolean() });

export const ExploreQuerySchema = z.object({
  curatorId: z.string().optional(),
  title: z.string().trim().min(1).max(100).optional(),
});

export type ExploreQuery = z.infer<typeof ExploreQuerySchema>;

export const VideoLikeRequestSchema = z.object({
  isLike: z.boolean(),
});

export type VideoLikeRequest = z.infer<typeof VideoLikeRequestSchema>;

// 좋아요 토글 응답 — likeCount는 서버가 확정한 값이라 낙관적 ±1을 덮는 데 쓴다
export interface LikeToggleResult {
  videoId: number;
  isLike: boolean;
  likeCount: number;
}

export const VideoBookmarkRequestSchema = z.object({
  isBookmarked: z.boolean(),
});
