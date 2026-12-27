import { useAuth } from "@/app/_hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// 未ログインのときはログインページに移動させるカスタムフック (第10回 6.1)
export const useRouteGuard = () => {
  const router = useRouter();
  const { isLoading, session, token } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    // ログインしていないときはログインページにリダイレクト
    if (session === null) {
      router.replace("/login");
    }
  }, [isLoading, router, session]);

  return { isAuthenticated: session !== null, session, token };
};
