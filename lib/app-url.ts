/**
 * 이 앱이 서비스되는 절대 주소. `metadataBase`(og:image 절대주소)와 better-auth
 * `baseURL`이 **같은 값**을 써야 하므로 여기 한 곳에서만 정한다 — auth 서버가
 * 같은 앱 안에 있기 때문이다(`lib/auth-client.ts`).
 *
 * 우선순위:
 * 1. `NEXT_PUBLIC_APP_URL` — 커스텀 도메인을 붙였을 때의 명시적 오버라이드.
 *    로컬 `.env`도 이 경로를 탄다
 * 2. `VERCEL_PROJECT_PRODUCTION_URL` — Vercel이 넣어주는 **안정적인** 프로덕션
 *    도메인(배포마다 바뀌는 `VERCEL_URL`과 다르다). 도메인이 바뀌어도 사람이
 *    환경변수를 갱신할 필요가 없다
 * 3. 로컬 폴백 — `next dev -p 8080`과 맞춘다
 *
 * ⚠️ Vercel이 주는 값에는 **스킴이 없다**(`snipcut.vercel.app`). 그래서 여기서
 * `https://`를 붙인다 — 스킴 없는 값을 그대로 넘기면 better-auth가 `new URL()`에서
 * `Invalid base URL`로 빌드를 깨뜨린다.
 *
 * ⚠️ `??`가 삼항 조건이 아니라 삼항 **전체**를 감싸야 1번 우선순위가 성립한다.
 */
export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:8080");
