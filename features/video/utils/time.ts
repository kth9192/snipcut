const hourRef = 60 * 60;
const minuteRef = 60;

// 0을 채우지 않는다 — `5초`·`1분 5초`·`1시간 2분`. 결과가 계측 막대에서 「55분 5초에서
// 30초」처럼 문장 안에 들어가서 읽기 쉬운 쪽을 골랐다(2026-11-17 사용자 결정). 옛 판은
// 초만 채우고 1분 미만의 `0초`만 예외라 썸 라벨에 `03초`가 떴다. 기각 — 뒤 단위만 채우기
// (`1분 05초`·`1시간 02분`): 슬라이더 라벨 폭은 일정하지만 문장 안에서 딱딱하다.
//
// ⚠️ 공백은 단위 **사이**에만 있고 끝에는 없다. 옛 판의 끝 공백(`55분29초 `)이 계측
// 주석에서 「에서」 앞으로 흘러 「55분29초 에서 30초」로 나왔다.
//
// 1시간을 넘으면 기본은 초를 버린다 — 계측 막대의 영상 길이(「1시간 56분에서 30초」)엔
// 그걸로 충분하다. 편집기 썸은 `withSeconds`로 초까지 낸다: 버리면 1:03:19–1:03:49
// 같은 30초 구간에서 두 썸이 모두 「1시간 3분」이 되어 화면에서도 낭독에서도
// 시작과 끝을 가를 수 없었다(2026-11-20 확인).
export const convertSliderFormat = (
  time: number,
  { withSeconds = false }: { withSeconds?: boolean } = {},
) => {
  const second = Math.floor(time % minuteRef);

  if (time >= hourRef) {
    const hour = Math.floor(time / hourRef);
    const minute = Math.floor((time % hourRef) / minuteRef);
    return withSeconds
      ? `${hour}시간 ${minute}분 ${second}초`
      : `${hour}시간 ${minute}분`;
  }

  if (time >= minuteRef) {
    return `${Math.floor(time / minuteRef)}분 ${second}초`;
  }

  return `${second}초`;
};

export const convertIndicatorFormat = (time: number) => {
  let result;
  let hour = Math.floor(time / hourRef);
  let minute = Math.floor((time % hourRef) / 60);
  let second = Math.floor(time % minuteRef);

  time >= hourRef
    ? (result = `${hour}:${zeroFormatter(minute)}:${zeroFormatter(second)}`)
    : (result = `${minute}:${zeroFormatter(second)}`);

  return result;
};

const zeroFormatter = (time: number) => {
  return time >= 10 ? `${time}` : `0${time}`;
};
