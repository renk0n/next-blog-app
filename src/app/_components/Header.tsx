"use client";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFish,
  faGear,
  faRightFromBracket,
  faRightToBracket,
} from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { supabase } from "@/utils/supabase";
import { useAuth } from "@/app/_hooks/useAuth";

const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoading, session } = useAuth();
  const isAdmin = pathname.startsWith("/admin");

  // ログアウトしてトップページに移動 (第10回 5.2)
  const logout = async () => {
    await supabase.auth.signOut();
    toast.success("ログアウトしました");
    router.replace("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-800 shadow">
      <div
        className={cn(
          "mx-auto max-w-4xl px-4 py-3",
          "flex flex-wrap items-center justify-between gap-2",
          "font-bold text-white",
        )}
      >
        <Link href="/" className="text-lg">
          <FontAwesomeIcon icon={faFish} className="mr-1.5 text-sky-300" />
          NextBlogApp.
        </Link>
        <nav
          aria-label="メインメニュー"
          className="flex items-center gap-3 sm:gap-4"
        >
          <Link href="/about" className="hover:text-sky-300">
            About
          </Link>
          {/* 認証状態に応じた出し分け (確認中は何も表示しない) */}
          {!isLoading &&
            (session ? (
              <>
                <Link
                  href="/admin"
                  className={cn(
                    "rounded-full px-3 py-1 text-sm",
                    isAdmin
                      ? "bg-sky-400 text-slate-900"
                      : "bg-slate-700 hover:bg-slate-600",
                  )}
                >
                  <FontAwesomeIcon icon={faGear} className="mr-1" />
                  管理画面
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Logout"
                  title="Logout"
                  className="hover:text-sky-300"
                >
                  <FontAwesomeIcon
                    icon={faRightFromBracket}
                    className="sm:mr-1"
                  />
                  {/* スマホでは幅を節約するためアイコンだけ表示 */}
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <Link href="/login" className="hover:text-sky-300">
                <FontAwesomeIcon icon={faRightToBracket} className="mr-1" />
                Login
              </Link>
            ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
