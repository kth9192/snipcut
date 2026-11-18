import type { Metadata } from "next";

// `/me/clips/page.tsx`는 `useSearchParams` 때문에 클라이언트 컴포넌트라 `metadata`를
// 내보낼 수 없다. 제목만 이 서버 레이아웃이 맡는다 — 하위 `[id]` 페이지가 자기 제목을
// 정하면 그쪽이 이긴다.
export const metadata: Metadata = { title: "내 클립" };

export default function MyClipsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
