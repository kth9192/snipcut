// 쿼리 키는 부작용 없는 순수 정의로 유지한다. 이 파일은 아무것도 import 하지 않으므로
// 다른 feature(예: 회원삭제 뮤테이션)가 video 캐시를 무효화할 때 axios·훅을 끌고 오지 않고
// 키만 가볍게 가져다 쓸 수 있다.
export const videoKeys = {
  all: ["video"] as const,
  list: () => [...videoKeys.all, "list"] as const,
  publicList: (userId?: string) =>
    [...videoKeys.all, "public", ...(userId ? [userId] : [])] as const,
};
