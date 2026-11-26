// Prisma `Int`(Postgres int4) 열의 상한. 이보다 큰 값을 where에 넣으면 Prisma가
// 오류를 던져 500이 된다(2026-11-26 운영 `?cursor=3000000000` 실측).
export const INT4_MAX = 2_147_483_647;

/**
 * 주소의 id·커서처럼 바깥에서 온 문자열을 int4 양의 정수로 읽는다.
 * 읽지 못하면 `undefined` — 호출하는 쪽이 「없는 것」으로 다룬다(커서는 무시, id는 404).
 */
export const parsePositiveInt4 = (value: string | null | undefined) => {
  if (!value) return undefined;

  const n = Number(value);

  return Number.isInteger(n) && n > 0 && n <= INT4_MAX ? n : undefined;
};
