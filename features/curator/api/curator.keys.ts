export const curatorKeys = {
  all: ["curator"] as const,
  profile: (id: string) => [...curatorKeys.all, "profile", id] as const,
};
