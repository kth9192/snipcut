import { extractYoutubeId, YOUTUBE_MAX_UPLOAD_SEC } from "@/lib/youtube";
import { z } from "zod";

// 응답 형태의 정본은 **스키마**이고 타입은 z.infer로 뽑는다. 인터페이스와 스키마를
// 둘 다 손으로 두면 갈라지는데 아무도 못 잡는다 — 실제로 북마크 목록 스키마를 손으로
// 옮겨 적다가 필드 넷을 빠뜨렸다. 경계에서 parse를 걸면 스키마에 없는 키가 응답에서
// 제거되므로, TS가 원리적으로 못 잡는 것(스프레드로 새어든 잉여 필드)까지 닫힌다.
export const VideoSchema = z.object({
  id: z.number(),
  youtubeId: z.string().nullable(),
  name: z.string(),
  createAt: z.date(),
  startAt: z.number(),
  endAt: z.number(),
  videoUrl: z.string(),
  isPublic: z.boolean(),
  likeCount: z.number(),
  duration: z.number().nullable(),
});

export type Video = z.infer<typeof VideoSchema>;

export const ClipAuthorSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export type ClipAuthor = z.infer<typeof ClipAuthorSchema>;

export const PublicClipSchema = VideoSchema.extend({
  user: ClipAuthorSchema,
  isLiked: z.boolean(),
  isBookmarked: z.boolean(),
});

export type PublicClip = z.infer<typeof PublicClipSchema>;

// 상세 조회에만 실리는 필드 — 진입 표면이 `/clip/[id]` 전용이라 목록은 이 값을
// 만들지 않는다. PublicClip에 optional로 얹으면 공용 타입이 못 지킬 약속을 한다.
export const ClipDetailSchema = PublicClipSchema.extend({
  isBookmarked: z.boolean(),
});

export type ClipDetail = z.infer<typeof ClipDetailSchema>;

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
    duration: z
      .number()
      .int()
      .positive()
      .max(YOUTUBE_MAX_UPLOAD_SEC)
      .optional(),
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
  isBookmark: z.boolean(),
});
