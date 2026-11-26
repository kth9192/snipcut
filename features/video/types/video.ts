import { VIDEO_ID_RE, YOUTUBE_MAX_UPLOAD_SEC } from "@/lib/youtube";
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
  duration: z.number(),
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

// 상세 응답은 공개 목록 항목과 같은 모양이다. 상세에만 실리는 필드가 생기면
// 여기서 PublicClipSchema를 extend한 스키마로 되돌린다.
export type ClipDetail = PublicClip;

// 클립 생성 요청 — API 경계 런타임 검증 + 타입 추론(단일 소스)
export const VideoRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    startAt: z.number().nonnegative(),
    endAt: z.number().positive(),
    youtubeId: z.string().regex(VIDEO_ID_RE, {
      error: "영상 하나를 지정하는 유튜브 주소를 넣어주세요",
    }),
    // 필수다(2026-09-09). 길이를 못 읽었다는 건 **재생 가능한 영상이 아니라는 뜻**이라,
    // 라이브·비공개·삭제·API 미준비가 이 하나로 같이 닫힌다. 라이브를 따로 감지하지
    // 않는 이유가 이것이다. 예전엔 optional이라 클라가 필드를 빼서 저장했고, 그 바람에
    // 아래 `.max()` 상한이 우회됐다.
    duration: z
      .number()
      .int()
      .positive({
        error: "영상 길이를 아직 읽지 못했어요. 잠시 후 다시 시도해주세요",
      })
      .max(YOUTUBE_MAX_UPLOAD_SEC, {
        error: "12시간이 넘는 영상은 클립을 만들 수 없어요",
      }),
  })
  .refine((v) => v.endAt > v.startAt, {
    error: "endAt must be greater than startAt",
    path: ["endAt"],
  });

export type VideoRequest = z.infer<typeof VideoRequestSchema>;

// 공개 토글 요청
export const VideoPatchSchema = z.object({ isPublic: z.boolean() });

const ClipTitleQuery = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .optional()
  .catch(undefined);

export const SavedListQuerySchema = z.object({
  title: ClipTitleQuery,
  sort: z
    .enum(["latest", "oldest", "name"])
    .default("latest")
    .catch("latest"),
});

export type SavedListQuery = z.infer<typeof SavedListQuerySchema>;

export const ExploreQuerySchema = z.object({
  // better-auth 사용자 id는 32자다. 길이 제한이 없으면 아무 길이의 문자열이 where까지 간다.
  curatorId: z.string().max(64).optional().catch(undefined),
  title: ClipTitleQuery,
  sort: z
    .enum(["latest", "oldest", "popular"])
    .default("latest")
    .catch("latest"),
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

export const ClipListQuerySchema = z.object({
  // 상한이 없으면 아주 큰 page가 Prisma skip까지 그대로 간다. 넘으면 1페이지로 떨어진다.
  page: z.coerce.number().int().min(1).max(10_000).default(1).catch(1),
  sort: z
    .enum(["createAt", "name", "duration", "likeCount"])
    .default("createAt")
    .catch("createAt"),
  order: z.enum(["asc", "desc"]).default("desc").catch("desc"),
  isPublic: z.stringbool().optional().catch(undefined),
  title: ClipTitleQuery,
});

export type ClipListQuery = z.infer<typeof ClipListQuerySchema>;

// 기본 조회(최신순·전체). 홈처럼 컨트롤이 없는 표면이 쓴다 — `{}`를 넘길 수 없기
// 때문이다(`.default()`가 채우므로 출력 타입에선 sort·order가 필수다). 이 상수를
// 거쳐야 홈과 `/me/clips`의 기본 상태가 **같은 캐시 키**를 쓴다.
export const DEFAULT_CLIP_LIST_QUERY: ClipListQuery = ClipListQuerySchema.parse(
  {},
);
