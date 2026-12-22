import { useEffect, useState } from "react";

type Result<T> =
  | { url: string; data: T; error?: never }
  | { url: string; data?: never; error: string };

export const useApiData = <T>(url: string) => {
  const [result, setResult] = useState<Result<T>>();

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const response = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          const body = await response.json();
          throw new Error(body.error || "データの取得に失敗しました");
        }

        const data: T = await response.json();
        if (!controller.signal.aborted) setResult({ url, data });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            url,
            error:
              error instanceof Error
                ? error.message
                : "データの取得に失敗しました",
          });
        }
      }
    };

    void load();
    return () => controller.abort();
  }, [url]);

  return result?.url === url ? result : undefined;
};
