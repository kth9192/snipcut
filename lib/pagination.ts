import { parsePositiveInt4 } from "./int4";

export const PAGE_SIZE = 20;

export const readCursor = (params: URLSearchParams) =>
  parsePositiveInt4(params.get("cursor"));

export const paginate = <T extends { id: number }>(rows: T[]) => {
  const hasNext = rows.length > PAGE_SIZE;

  const page = hasNext ? rows.slice(0, PAGE_SIZE) : rows;

  const nextCursor = hasNext ? page[page.length - 1].id : null;

  return { page, nextCursor };
};

export const cursorArgs = (cursor?: number) => ({
  take: PAGE_SIZE + 1,
  ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
});

export const scopedCursor = async (
  cursor: number | undefined,
  exists: (id: number) => Promise<unknown>,
) => {
  if (!cursor) return undefined;

  return (await exists(cursor)) ? cursor : null;
};
