import { NextResponse } from "next/server";
import { supabase } from "@/utils/supabase";

// 管理用 API の先頭で呼び出して、ログイン済みのユーザからのリクエストか確認する (第11回 2.2)
// 確認できたら null、できなければ 401 Unauthorized のレスポンスを返す
export const requireAdmin = async (req: Request) => {
  const token = req.headers.get("Authorization");
  if (token) {
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data.user && !data.user.is_anonymous) return null;
  }
  return NextResponse.json({ error: "ログインが必要です" }, { status: 401 });
};
