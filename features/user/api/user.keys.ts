export const userKeys = {
  all: ["user"] as const,
  list: () => [...userKeys.all, "list"] as const,
  influence: (id: string) => [...userKeys.all, "influence", id] as const,
};
