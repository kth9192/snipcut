// 테스트에서 DB 결과를 확인한다. 앱과 같은 연결 경로(lib/db.ts의 로컬 분기)를 탄다.
// 운영 DB 차단은 e2e/playwright.config.ts가 테스트 전에 한다.
export { default as db } from "../lib/db";
