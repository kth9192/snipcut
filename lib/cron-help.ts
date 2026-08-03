export const isAuthorizedCron = (
  authorization: string | null,
  secret: string | undefined,
): boolean => {
  if (!secret) return false;

  if (!authorization) return false;

  return authorization === `Bearer ${secret}`;
};
