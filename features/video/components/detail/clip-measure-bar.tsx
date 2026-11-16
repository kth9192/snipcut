import { convertSliderFormat } from "../../utils/time";

interface ClipMeasureBarProps {
  duration: number;
  startAt: number;
  endAt: number;
}

function ClipMeasureBar({ duration, startAt, endAt }: ClipMeasureBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="mx-auto text-muted-foreground text-sm">
        <span className="font-medium tabular-nums text-foreground">
          {convertSliderFormat(duration)}
        </span>
        <span>에서 </span>
        <span className="font-medium tabular-nums text-foreground">
          {convertSliderFormat(endAt - startAt)}
        </span>
      </div>
      {/* ⚠️ 폭과 높이가 다른 일을 한다 — **폭은 정보, 높이는 존재감**이다.
          구간이 트랙과 같은 높이면 0.9% 클립에서 4×4px 점이 되어 눈이 못 찾는데,
          **작음을 느끼려면 먼저 보여야 한다.** 그래서 컨테이너를 트랙보다 높게 잡는다.
          폭엔 손대지 않으므로 「최소 폭을 주지 않는다」는 결정을 안 어긴다.

          ⚠️ 그런데 통짜로 높이면 **슬라이더 손잡이로 읽힌다.** 손잡이는 하나고
          구간은 시작과 끝이 있으므로, **앞뒤에만 기둥을 세우고 가운데는 트랙 높이로
          낮춘다** — 영상 편집기의 in/out 표시와 같은 어휘다. 이 형태는 스스로 적응한다:
          구간이 좁으면 기둥 둘이 붙어 눈금 하나가 되고(그땐 손잡이로 안 보인다),
          넓어질수록 괄호로 벌어진다 — **손잡이로 오해될 크기에서만 괄호가 나타난다.** */}
      <div className="relative w-full h-5 overflow-hidden" aria-hidden="true">
        {/* 트랙 = 원본 전체. `rule`(장식 구분선)이 이 자리다 — 정보를 갖는 건 구간이고
            트랙은 그 구간이 「무엇의 일부인지」를 보이는 눈금일 뿐이다. */}
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-border rounded-full" />
        {/* 양 끝 눈금 — 트랙이 원본 전체라는 표시다. 없을 땐 구간이 가운데 놓인 장식으로
            읽혔다(2026-09-25 사용자 관찰). 레드 기둥과 헷갈리지 않게 회색·짧게 둔다. */}
        <div className="absolute left-0 top-1/2 w-0.5 h-3 -translate-y-1/2 bg-muted-foreground" />
        <div className="absolute right-0 top-1/2 w-0.5 h-3 -translate-y-1/2 bg-muted-foreground" />
        {/* 구간 = 앵커 레드. `product.md`가 「대담함을 여기 하나에만 쓴다 — 화면에서
            유일하게 목소리를 내는 게 차별점 그 자체가 되도록」이라 정한 자리다.
            ⚠️ `bg-accent`가 아니다 — CSS의 `--accent`는 중성 0.942고 앵커는 `--primary`다.
            레드 액센트라는 역할과 CSS의 accent 토큰을 혼동하지 않는다. */}
        <div
          className="absolute inset-y-0"
          style={{
            left: `${(startAt / duration) * 100}%`,
            width: `${((endAt - startAt) / duration) * 100}%`,
          }}
        >
          {/* 가운데 — 트랙과 같은 높이다. 「트랙의 이 부분이 클립」이라는 뜻이라
              단절이 아니라 연속으로 읽혀야 한다 */}
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-primary" />
          {/* 앞뒤 기둥 — 여기가 시작이고 여기가 끝이다 */}
          <div className="absolute inset-y-0 left-0 w-1.5 bg-primary" />
          <div className="absolute inset-y-0 right-0 w-1.5 bg-primary" />
        </div>
      </div>
    </div>
  );
}

export default ClipMeasureBar;
