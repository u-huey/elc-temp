import { z } from "zod";

export const SHORT_TITLE_MAX = 40;

export const shortTitleSchema = z
  .string()
  .transform((v) => v.normalize("NFC"))
  .refine((v) => [...v.trim()].length <= SHORT_TITLE_MAX, { message: `Tên ngắn không được quá ${SHORT_TITLE_MAX} ký tự` })
  .optional();
