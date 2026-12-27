import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { NextResponse, NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import type { Category } from "@/generated/prisma/client";
import { categorySchema } from "@/app/_lib/categorySchema";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// Prisma のエラーコードを HTTP のレスポンスに変換する
const toErrorResponse = (error: unknown, fallback: string) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "指定されたカテゴリは見つかりませんでした" },
        { status: 404 },
      );
    }
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "同じ名前のカテゴリが既に存在します" },
        { status: 409 },
      );
    }
  }
  return NextResponse.json({ error: fallback }, { status: 500 });
};

// [PUT] /api/admin/categories/[id] カテゴリの名前を変更
export const PUT = async (req: NextRequest, routeParams: RouteParams) => {
  // ログイン済みのユーザ (管理者) からのリクエストか確認
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { id } = await routeParams.params;
    const parsed = categorySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    }
    const category: Category = await prisma.category.update({
      where: { id },
      data: { name: parsed.data.name },
    });
    return NextResponse.json(category);
  } catch (error) {
    console.error(error);
    return toErrorResponse(error, "カテゴリの名前変更に失敗しました");
  }
};

// [DELETE] /api/admin/categories/[id] カテゴリを削除
export const DELETE = async (req: NextRequest, routeParams: RouteParams) => {
  // ログイン済みのユーザ (管理者) からのリクエストか確認
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { id } = await routeParams.params;
    const category: Category = await prisma.category.delete({ where: { id } });
    return NextResponse.json({ msg: `「${category.name}」を削除しました。` });
  } catch (error) {
    console.error(error);
    return toErrorResponse(error, "カテゴリの削除に失敗しました");
  }
};
