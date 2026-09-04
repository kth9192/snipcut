const hourRef = 60 * 60;
const minuteRef = 60;

export const convertSliderFormat = (time: number) => {
  let result;
  let second = Math.floor(time % minuteRef);

  if (time >= hourRef) {
    let hour = Math.floor(time / hourRef);
    let minute = Math.floor((time % (hourRef * hour)) / 60);
    result = `${hour}시간 ${minute}분`;
  } else if (time >= minuteRef) {
    // ⚠️ 공백은 단위 **사이**에 있고 끝에는 없다 — `시간 분` 분기와 같은 규칙이다.
    // 옛 판은 반대(`55분29초 `)였고, 그 끝 공백이 계측 주석에서 「에서」 앞으로 흘러
    // 「55분29초 에서 30초」로 나왔다. 문서 넷은 처음부터 「55분 29초」로 적고 있었다.
    result = `${Math.floor(time / minuteRef)}분 ${
      second >= 10 ? `${second}초` : `${second.toString().padStart(2, "0")}초`
    }`;
  } else {
    result =
      second >= 10
        ? `${second}초`
        : second !== 0
          ? `${second.toString().padStart(2, "0")}초`
          : `0초`;
  }

  return result;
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
