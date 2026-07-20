---
name: youtube-embed-localhost-botwall
description: YouTube 임베드가 localhost에서 "sign in to confirm you're not a bot" 봇월을 띄움 — 실도메인 테스트 워크플로
metadata:
  type: project
---

YouTube 임베드 플레이어(react-player)는 **localhost에서 "Sign in to confirm you're not a bot" 봇월**을 띄워 재생이 막힌다. 로그인·서드파티 쿠키 허용으로도 잘 안 풀린다. 배포된 실도메인에서는 정상 재생됨 → **localhost origin 한정 문제**(우리 코드 무관).

**Why:** YouTube 봇 탐지가 임베드까지 확대됨. localhost는 도메인 평판이 없어 더 빡빡하게 플래그됨. 2024~ 광범위하게 보고된 YouTube 측 정책.

**How to apply (개발 중 플레이어 테스트):**
- `cloudflared tunnel --url http://localhost:8080` (이미 설치됨) → 실 HTTPS 도메인 발급 → 그 URL로 접속하면 봇월 통과.
- auth/DB 마찰 회피용으로 로그인 없이 `<Player>`만 렌더하는 임시 격리 페이지(`app/test-player`)를 쓰면 깔끔. 검증 후 삭제.
- **preview 배포는 주의**: Vercel postinstall `prisma generate`가 schema 기준 client를 만드는데, DB에 없는 컬럼이 schema에 있으면 런타임 쿼리가 깨짐 → 배포 전 `db push` 필요. 관련: [[prisma5-client-db-drift]]
- YouTube 임베드 안정성은 [[product.md]] "공식 표면만 사용" 정책 하에서도 구조적 장기 리스크(서드파티 쿠키 차단 추세).
