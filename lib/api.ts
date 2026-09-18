import { NextResponse } from "next/server";

// 클라가 읽는 에러 응답 계약 (ApiError가 내보내는 본문 형태)
export type ApiErrorBody = {
  message: string;
  fieldErrors?: Record<string, string[]>;
};

// 클라가 읽는 성공 응답 계약. 페이로드는 항상 result다. 목록은 아래 목록 응답 타입을 쓴다.
// 에러는 이 봉투에 담지 않는다 — 비-2xx + ApiError(위)가 담당하며 axios가 자동 reject한다.
export type ApiResponse<T, M = { nextCursor: number | null }> = {
  result: T;
  meta?: M;
};

// 목록 응답 계약. 부가정보(커서·총 개수)는 meta이고 **필수**다 — 위 ApiResponse의 meta는
// 옵셔널이라 라우트가 통째로 빠뜨려도 tsc가 못 잡는다(`rules.md` R20).
export type ApiListResponse<T, M = { nextCursor: number | null }> = {
  result: T;
  meta: M;
};

export const ApiError = (
  message: string,
  status: number,
  errors?: Record<string, string[] | undefined>,
) => {
  return NextResponse.json(
    {
      message,
      ...(errors && { fieldErrors: errors }),
    },
    { status },
  );
};
