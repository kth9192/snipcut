const hourRef = 60 * 60;
const minuteRef = 60;

// 0을 채우지 않는다 — `5초`·`1분 5초`·`1시간 2분`. 결과가 계측 막대에서 「55분 5초에서
// 30초」처럼 문장 안에 들어가서 읽기 쉬운 쪽을 골랐다(2026-11-17 사용자 결정). 옛 판은
// 초만 채우고 1분 미만의 `0초`만 예외라 썸 라벨에 `03초`가 떴다. 기각 — 뒤 단위만 채우기
// (`1분 05초`·`1시간 02분`): 슬라이더 라벨 폭은 일정하지만 문장 안에서 딱딱하다.
//
// ⚠️ 공백은 단위 **사이**에만 있고 끝에는 없다. 옛 판의 끝 공백(`55분29초 `)이 계측
// 주석에서 「에서」 앞으로 흘러 「55분29초 에서 30초」로 나왔다.
export const convertSliderFormat = (time: number) => {
  const second = Math.floor(time % minuteRef);

  if (time >= hourRef) {
    const hour = Math.floor(time / hourRef);
    const minute = Math.floor((time % hourRef) / minuteRef);
    return `${hour}시간 ${minute}분`;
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
