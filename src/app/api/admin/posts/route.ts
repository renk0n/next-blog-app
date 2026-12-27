import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { NextResponse, NextRequest } from "next/server";
import type { Post } from "@/generated/prisma/client";
import { Prisma } from "@/generated/prisma/client";
import { postSchema } from "@/app/_lib/postSchema";

// [POST] /api/admin/posts 投稿記事を追加
export const POST = async (req: NextRequest) => {
  // ログイン済みのユーザ (管理者) からのリクエストか確認
  const authError = await requireAdmin(req);
  if (authError) return authError;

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

    // 投稿記事テーブルにレコードを追加
    const post: Post = await prisma.post.create({
      data: {
        title,
        content,
        coverImageURL,
        // Prismaのネスト機能で関連カテゴリを同時作成（中間テーブル自動生成）
        // もし、カテゴリが存在しなければ外部キー制約違反エラー "P2003" が発生
        categories: {
          create: categoryIds.map((categoryId) => ({
            categoryId,
          })),
        },
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);

    // 外部キー制約違反のエラーをキャッチ
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return NextResponse.json(
          { error: "指定されたカテゴリの一部が存在しません" },
          { status: 400 },
        );
      }
    }

    return NextResponse.json(
      { error: "投稿記事の作成に失敗しました" },
      { status: 500 },
    );
  }
};
