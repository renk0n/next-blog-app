import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { NextResponse, NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import type { Category } from "@/generated/prisma/client";
import { categorySchema } from "@/app/_lib/categorySchema";

// [POST] /api/admin/categories カテゴリを追加
export const POST = async (req: NextRequest) => {
  // ログイン済みのユーザ (管理者) からのリクエストか確認
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const parsed = categorySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    }
    const category: Category = await prisma.category.create({
      data: {
        name: parsed.data.name,
      },
    });
    return NextResponse.json(category);
  } catch (error) {
    console.error(error);
    // name は @unique なので、同じ名前があると "P2002" エラーになる
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "同じ名前のカテゴリが既に存在します" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "カテゴリの作成に失敗しました" },
      { status: 500 },
    );
  }
};
