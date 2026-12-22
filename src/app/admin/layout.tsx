"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faNewspaper, faTags } from "@fortawesome/free-solid-svg-icons";

// 管理画面のメニュー
const menuItems = [
  { href: "/admin/posts", label: "投稿記事", icon: faNewspaper },
  { href: "/admin/categories", label: "カテゴリ", icon: faTags },
] as const;

type Props = {
  children: React.ReactNode;
};

// /admin 以下の全ページに共通するレイアウト (タブ型のメニュー)
const AdminLayout: React.FC<Props> = ({ children }) => {
  const pathname = usePathname();

  return (
    <div>
      <nav
        aria-label="管理メニュー"
        className="mb-6 flex gap-1 rounded-xl bg-slate-200/70 p-1"
      >
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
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
              {item.label}の管理
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
};

export default AdminLayout;
