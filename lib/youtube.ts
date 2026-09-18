/**
 * YouTube URL을 canonical 11자 video ID로 정규화한다.
 *
 * 같은 영상이 watch · youtu.be · embed · shorts · live · music 등 다른 URL로
 * 들어와도 동일한 ID로 수렴시켜 집계(Direction M) 키로 쓸 수 있게 한다.
 * `t` / `list` / `si` 등 부가 파라미터는 무시한다. 매칭 실패 시 null.
 */
export const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function extractYoutubeId(input: string): string | null {
  if (!input) return null;
  const raw = input.trim();
  if (!raw) return null;

  // 이미 순수 11자 ID로 들어온 경우
  if (VIDEO_ID_RE.test(raw)) return raw;

  let url: URL;
  try {
    url = new URL(raw.includes("://") ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");
  const isYouTubeHost =
    host === "youtu.be" ||
    host === "youtube.com" ||
    host === "youtube-nocookie.com" ||
    host.endsWith(".youtube.com");
  if (!isYouTubeHost) return null;

  let candidate: string | null = null;

  if (host === "youtu.be") {
    // youtu.be/<id>
    candidate = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else {
    const segments = url.pathname.split("/").filter(Boolean);
    const first = segments[0];
    if (first === "watch") {
      candidate = url.searchParams.get("v");
    } else if (
      first === "embed" ||
      first === "shorts" ||
      first === "live" ||
      first === "v"
    ) {
      candidate = segments[1] ?? null;
    } else if (url.searchParams.get("v")) {
      candidate = url.searchParams.get("v");
    }
  }

  return candidate && VIDEO_ID_RE.test(candidate) ? candidate : null;
}

const THUMBNAIL_HOST = "https://i.ytimg.com/vi";

export const thumbnailUrl = (videoId: string | null) => {
  if (videoId) {
    return `${THUMBNAIL_HOST}/${videoId}/hqdefault.jpg`;
  }
};

/**
 * 원본 유튜브 영상 링크. 클립 시작 지점(`t`)까지 딥링크해 공유받은 사람이
 * 원본에서도 같은 구간부터 볼 수 있게 한다.
 *
 * `videoId`가 없는 클립(플레이리스트 등 범위 외 URL)은 저장된 원본 URL을 그대로 쓴다.
 */
export const watchUrl = (
  videoId: string | null,
  startAt: number,
  fallback: string,
) =>
  videoId
    ? `https://www.youtube.com/watch?v=${videoId}&t=${Math.floor(startAt)}s`
    : fallback;

/**
 * OG 카드용 썸네일. `hqdefault`는 480×360(4:3)이라 16:9 영상이 레터박스로 들어가
 * 공유 카드가 어색해진다. 1280×720 `maxresdefault`를 우선 쓰되, 업로더가 저해상도로
 * 올린 영상은 404이므로 HEAD로 확인 후 폴백한다.
 *
 * 서버 전용(generateMetadata에서 요청당 1회 호출).
 */
export const ogThumbnail = async (videoId: string | null) => {
  if (!videoId) return null;

  const maxres = {
    url: `${THUMBNAIL_HOST}/${videoId}/maxresdefault.jpg`,
    width: 1280,
    height: 720,
  };

  try {
    const res = await fetch(maxres.url, {
      method: "HEAD",
      signal: AbortSignal.timeout(2000), // 크롤러를 붙잡지 않도록
    });
    if (res.ok) return maxres;
  } catch {
    // 네트워크 실패·타임아웃 → 항상 존재하는 hqdefault로
  }

  return {
    url: `${THUMBNAIL_HOST}/${videoId}/hqdefault.jpg`,
    width: 480,
    height: 360,
  };
};

/**
 * 유튜브 업로드 최대 길이(초) — 인증 계정 기준 12시간.
 *
 * 우리는 이걸 **라이브 판별 휴리스틱**으로 쓴다. 라이브 스트림의 `duration`은
 * 영상 길이가 아니라 **방송 시작 이후 경과 시간**이라 계속 자라고 이 한도를 넘는다
 * (실측 2026-09-01: 281시간 43분). ⚠️ `Infinity`가 아니라 **유한한 값**이라
 * `Number.isFinite`로는 안 걸러진다 — 그게 이 상수가 있는 이유다.
 *
 * ⚠️ 12시간 미만 라이브(방송 3시간차 등)는 통과한다. 정확한 판별은 Data API의
 *    `liveBroadcastContent`가 필요하고, 그게 이 프로젝트에서 Data API를 부를 유일한 이유다.
 */
export const YOUTUBE_MAX_UPLOAD_SEC = 12 * 60 * 60;
