import type { Category } from "./Category";

// GET /api/posts のレスポンス (配列の要素) の型
export type PostListItem = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  updatedAt: string;
  categories: { category: Category }[];
};

// GET /api/posts/[id] のレスポンスの型
export type PostDetail = PostListItem;
