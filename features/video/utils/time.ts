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
    result = `${Math.floor(time / minuteRef)}분${
      second >= 10 ? `${second}초` : `${second.toString().padStart(2, "0")}초`
    } `;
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
