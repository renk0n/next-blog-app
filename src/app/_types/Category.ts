export type Category = {
  id: string;
  name: string;
};

// GET /api/categories のレスポンス (配列の要素) の型
// _count.posts には、そのカテゴリが付いている投稿記事の数が入る
export type CategoryListItem = Category & {
  createdAt: string;
  updatedAt: string;
  _count: { posts: number };
};
