import { z } from "zod";

export const NAME_MIN = 2;
export const NAME_MAX = 20;
export const BIO_MAX = 160;

export const ProfileUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(NAME_MIN, {
        error: `닉네임은 ${NAME_MIN}~${NAME_MAX}자로 입력해주세요`,
      })
      .max(NAME_MAX, {
        error: `닉네임은 ${NAME_MIN}~${NAME_MAX}자로 입력해주세요`,
      })
      .optional(),
    description: z
      .string()
      .trim()
      .max(BIO_MAX, { error: `소개는 ${BIO_MAX}자 이내로 입력해주세요` })
      .optional(),
  })
  .strict();
