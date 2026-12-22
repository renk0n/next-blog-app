"use client";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFish, faGear } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Header: React.FC = () => {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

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
        <nav aria-label="メインメニュー" className="flex items-center gap-4">
          <Link href="/about" className="hover:text-sky-300">
            About
          </Link>
          <Link
            href="/admin/posts"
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
        </nav>
      </div>
    </header>
  );
};

export default Header;
