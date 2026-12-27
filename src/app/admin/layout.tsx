"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faNewspaper,
  faTags,
  faUserShield,
} from "@fortawesome/free-solid-svg-icons";
import { useRouteGuard } from "@/app/_hooks/useRouteGuard";
import Loading from "@/app/_components/Loading";

// 管理画面のメニュー
const menuItems = [
  { href: "/admin", label: "ホーム", short: "ホーム", icon: faHouse },
  {
    href: "/admin/posts",
    label: "投稿記事の管理",
    short: "記事",
    icon: faNewspaper,
  },
  {
    href: "/admin/categories",
    label: "カテゴリの管理",
    short: "カテゴリ",
    icon: faTags,
  },
] as const;

type Props = {
  children: React.ReactNode;
};

// /admin 以下の全ページに共通するレイアウト
// ・ルートガード: ログインしていなければ /login に移動 (第10回 6章)
// ・タブ型の管理メニュー
const AdminLayout: React.FC<Props> = ({ children }) => {
  const pathname = usePathname();
  const { isAuthenticated, session } = useRouteGuard();

  // 認証済みが確認できるまでは中身を表示しない
  if (!isAuthenticated) {
    return <Loading message="ログイン状態を確認しています..." />;
  }

  return (
    <div>
      <p className="mb-2 text-right text-xs text-slate-500">
        <FontAwesomeIcon icon={faUserShield} className="mr-1" />
        {session?.user.email} でログイン中
      </p>
      <nav
        aria-label="管理メニュー"
        className="mb-6 flex gap-1 rounded-xl bg-slate-200/70 p-1"
      >
        {menuItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold",
                isActive
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:bg-white/60",
              )}
            >
              <FontAwesomeIcon icon={item.icon} />
              {/* スマホでは短いラベル */}
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
};

export default AdminLayout;
