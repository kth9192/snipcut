import type { Metadata } from "next";

import MyPage from "./my-page";

// 화면은 `useSession`을 쓰는 클라이언트 컴포넌트라 `metadata`를 내보낼 수 없다.
// 탭 제목만 이 서버 페이지가 맡는다(`/me/clips/layout.tsx`와 같은 사정).
export const metadata: Metadata = { title: "내 프로필" };

export default function Page() {
  return <MyPage />;
}
