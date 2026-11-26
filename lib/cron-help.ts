import { createHash, timingSafeEqual } from "node:crypto";

// 이보다 짧은 시크릿은 설정 실수로 보고 거부한다(fail-closed). 로컬 `.env`(vercel env pull)
// 값은 2026-11-26에 64자였다 — 운영 값을 바꿀 때 이 하한을 넘는지 확인한다.
export const CRON_SECRET_MIN_LENGTH = 32;

const digest = (value: string) => createHash("sha256").update(value).digest();

export const isAuthorizedCron = (
  authorization: string | null,
  secret: string | undefined,
): boolean => {
  if (!secret || secret.trim().length < CRON_SECRET_MIN_LENGTH) return false;

  if (!authorization) return false;

  // 문자열 `===`는 앞에서부터 달라지는 지점에서 멈춘다. 해시를 맞춰 비교하면 길이가
  // 달라도 timingSafeEqual이 예외 없이 같은 시간으로 비교한다.
  return timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`));
};
