import { z } from "zod";

// カテゴリ名のルール (zod スキーマ)
export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "2文字以上16文字以内で入力してください")
    .max(16, "2文字以上16文字以内で入力してください"),
});
