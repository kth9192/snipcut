/**
 * YouTube URL을 canonical 11자 video ID로 정규화한다.
 *
 * 같은 영상이 watch · youtu.be · embed · shorts · live · music 등 다른 URL로
 * 들어와도 동일한 ID로 수렴시켜 집계(Direction M) 키로 쓸 수 있게 한다.
 * `t` / `list` / `si` 등 부가 파라미터는 무시한다. 매칭 실패 시 null.
 */
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function extractVideoId(input: string): string | null {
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

export const thumbnailUrl = (videoId: string | null) => {
  if (videoId) {
    return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  }
};
