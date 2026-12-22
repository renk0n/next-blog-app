// ウェブAPI を呼び出して、失敗したときはレスポンスの error を投げる
export const requestApi = async <T>(
  url: string,
  init: RequestInit = {},
): Promise<T> => {
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: init.body
      ? { "Content-Type": "application/json", ...init.headers }
      : init.headers,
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
