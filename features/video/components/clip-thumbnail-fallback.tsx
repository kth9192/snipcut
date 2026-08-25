import { Wordmark } from "@/components/wordmark";

/**
 * 유튜브 썸네일을 만들 수 없는 클립(`videoId`가 null인 과거 데이터)의 자리 채움.
 *
 * 설명 문구를 두지 않는다 — 영상 자체는 재생되므로 「영상 없음」류 문장은 사실과
 * 다르고, 카드 크기에서는 어차피 읽히지 않으면서 오류 화면처럼 보이기만 한다.
 * 대신 워드마크만 두어 빈 칸이 의도된 상태로 읽히게 한다.
 */
function ClipThumbnailFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-muted"
    >
      <Wordmark size="md" className="text-muted-foreground" />
    </div>
  );
}

export default ClipThumbnailFallback;
