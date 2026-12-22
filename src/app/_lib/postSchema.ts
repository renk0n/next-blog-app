import { z } from "zod";

// 投稿記事の入力値のルール (zod スキーマ)
// フロントエンド (フォーム) とバックエンド (API) の両方で同じルールを使う
export const TITLE_MAX = 60;
export const CONTENT_MAX = 5000;

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "タイトルを入力してください")
    .max(TITLE_MAX, `タイトルは${TITLE_MAX}文字以内で入力してください`),
  content: z
    .string()
    .trim()
    .min(1, "本文を入力してください")
    .max(CONTENT_MAX, `本文は${CONTENT_MAX}文字以内で入力してください`),
  coverImageURL: z
    .string()
    .trim()
    .min(1, "カバーイメージのURLを入力してください")
    .regex(
      /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i,
      "http(s):// から始まるURL か / から始まるパスを入力してください",
    ),
  categoryIds: z.array(z.string()),
});

// スキーマから型を自動生成 (型定義を二重に書かなくて済む)
export type PostFormValues = z.infer<typeof postSchema>;
