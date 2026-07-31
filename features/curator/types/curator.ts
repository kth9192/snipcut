/**
 * 프로필 표시 계약. `/curator/[id]` 서버 컴포넌트가 Prisma에서 직접 조회해
 * `CuratorProfileView`에 넘기는 형태 — API·DTO 파싱 경로는 없다(G-3 서버 전환).
 */
export interface CuratorProfile {
  id: string;
  name: string;
  image?: string | null;
  description?: string | null;
}
