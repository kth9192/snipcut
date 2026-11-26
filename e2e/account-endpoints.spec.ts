import { expect, test } from "@playwright/test";
import { signInAnonymously } from "./helpers";

// 앱은 Google 토큰을 로그인 말고는 쓰지 않는다 — 클라이언트는 signIn.social만 부른다.
// 쓰지 않는 better-auth 계정·토큰 엔드포인트는 disabledPaths로 막아 404다(plan 「안 쓰는 계정
// 엔드포인트 차단·OAuth 토큰 암호화」). 막기 전엔 익명 사용자가 /link-social을 직접 불러
// Google 계정을 익명 계정에 붙일 수 있었다.

const DISABLED: { method: "GET" | "POST"; path: string; body?: unknown }[] = [
  { method: "GET", path: "/api/auth/list-accounts" },
  { method: "POST", path: "/api/auth/link-social", body: { provider: "google" } },
  { method: "POST", path: "/api/auth/unlink-account", body: { providerId: "google" } },
  { method: "POST", path: "/api/auth/get-access-token", body: { providerId: "google" } },
  { method: "POST", path: "/api/auth/refresh-token", body: { providerId: "google" } },
  { method: "GET", path: "/api/auth/account-info" },
];

test("S10 안 쓰는 계정·토큰 엔드포인트는 로그인한 사용자에게도 404", async ({ page }) => {
  await signInAnonymously(page);

  const statuses = await page.evaluate(async (calls) => {
    const out: Record<string, number> = {};
    for (const { method, path, body } of calls) {
      const res = await fetch(path, {
        method,
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      out[path] = res.status;
    }
    return out;
  }, DISABLED);

  expect(statuses).toEqual(Object.fromEntries(DISABLED.map(({ path }) => [path, 404])));

  // 로그인 흐름은 그대로다 — 세션이 살아 있다.
  const session = await page.evaluate(() => fetch("/api/auth/get-session").then((r) => r.json()));
  expect(session?.user?.isAnonymous).toBe(true);
});
