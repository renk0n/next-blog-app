import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { NextResponse, NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import type { Post } from "@/generated/prisma/client";
import { postSchema } from "@/app/_lib/postSchema";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// 指定した id のレコードが存在しないときに Prisma が投げるエラーか
const isNotFoundError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2025";

// [PUT] /api/admin/posts/[id] 投稿記事の内容を更新
export const PUT = async (req: NextRequest, routeParams: RouteParams) => {
  // ログイン済みのユーザ (管理者) からのリクエストか確認
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await routeParams.params;
  try {
    // リクエストボディをフロントエンドと同じ zod スキーマで検証
    const parsed = postSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join("\n") },
        { status: 400 },
      );
    }
    const { title, content, coverImageURL } = parsed.data;
    const categoryIds = [...new Set(parsed.data.categoryIds)]; // 重複を除去

    // categoryIds に該当するカテゴリが全て存在するか確認
    const count = await prisma.category.count({
      where: { id: { in: categoryIds } },
    });
    if (count !== categoryIds.length) {
      return NextResponse.json(
        { error: "指定されたカテゴリの一部が存在しません" },
        { status: 400 },
      );
    }

    // 投稿記事の更新とカテゴリの付け替え (中間テーブルの作り直し) をまとめて実行
    const post: Post = await prisma.post.update({
      where: { id },
      data: {
        title,
        content,
        coverImageURL,
        categories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    if (isNotFoundError(error)) {
      return NextResponse.json(
        { error: `id='${id}'の投稿記事は見つかりませんでした` },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "投稿記事の更新に失敗しました" },
      { status: 500 },
    );
  }
};

// [DELETE] /api/admin/posts/[id] 投稿記事を削除
export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  // ログイン済みのユーザ (管理者) からのリクエストか確認
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await routeParams.params;
  try {
    // 中間テーブル (PostCategory) のレコードは onDelete: Cascade で一緒に削除される
    const post: Post = await prisma.post.delete({
      where: { id },
    });
    return NextResponse.json({ msg: `「${post.title}」を削除しました。` });
  } catch (error) {
    console.error(error);
    if (isNotFoundError(error)) {
      return NextResponse.json(
        { error: `id='${id}'の投稿記事は見つかりませんでした` },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "投稿記事の削除に失敗しました" },
      { status: 500 },
    );
  }
};
