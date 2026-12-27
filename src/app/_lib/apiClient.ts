// ウェブAPI を呼び出して、失敗したときはレスポンスの error を投げる
// token を渡すと Authorization ヘッダに付ける (管理用 API はログインが必要。第11回 2.3)
export const requestApi = async <T>(
  url: string,
  init: RequestInit = {},
  token?: string | null,
): Promise<T> => {
  const headers: Record<string, string> = {};
  if (init.body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = token;
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: { ...headers, ...(init.headers as Record<string, string>) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `${res.status}: ${res.statusText}`);
  }
  return body as T;
};

// catch した値からエラーメッセージを取り出す
export const toErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;
