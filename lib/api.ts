import { NextResponse } from "next/server";

// 클라가 읽는 에러 응답 계약 (ApiError가 내보내는 본문 형태)
export type ApiErrorBody = {
  message: string;
  fieldErrors?: Record<string, string[]>;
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
