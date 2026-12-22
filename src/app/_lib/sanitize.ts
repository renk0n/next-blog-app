import DOMPurify from "isomorphic-dompurify";

// 本文で使ってよい HTML タグ
const ALLOWED_TAGS = ["b", "strong", "i", "em", "u", "br"];

// 投稿記事の本文 (HTML) をサニタイズする
export const sanitizeContent = (html: string): string =>
  DOMPurify.sanitize(html, { ALLOWED_TAGS });

// 一覧表示用に HTML タグを取り除いたプレーンテキストにする
export const toPlainText = (html: string): string =>
  DOMPurify.sanitize(html.replace(/<br\s*\/?>/gi, " "), { ALLOWED_TAGS: [] });

// カバー画像として表示してよい URL か (http(s):// か / から始まるパス)
export const isDisplayableImageURL = (url: string): boolean =>
  /^(https?:\/\/|\/(?!\/))/i.test(url);
