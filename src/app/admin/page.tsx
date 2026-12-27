"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faNewspaper,
  faPenToSquare,
  faTag,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import type { PostListItem } from "@/app/_types/PostApi";
import type { Category } from "@/app/_types/Category";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";

// 管理者用機能の一覧 (ポータル画面) /admin  (第10回 2章)
const Page: React.FC = () => {
  const posts = useApiData<PostListItem[]>("/api/posts");
  const categories = useApiData<Category[]>("/api/categories");

  const links = [
    {
      href: "/admin/posts",
      icon: faNewspaper,
      title: "投稿記事の一覧",
      description: "記事の検索・編集・削除",
      count: posts?.data?.length,
    },
    {
      href: "/admin/posts/new",
      icon: faPenToSquare,
      title: "投稿記事の新規作成",
      description: "新しい記事を書く",
    },
    {
      href: "/admin/categories",
      icon: faTags,
      title: "カテゴリの一覧",
      description: "カテゴリの検索・編集・削除",
      count: categories?.data?.length,
    },
    {
      href: "/admin/categories/new",
      icon: faTag,
      title: "カテゴリの新規作成",
      description: "新しいカテゴリを作る",
    },
  ];

  return (
    <main>
      <AdminPageHeader title="管理者用機能の一覧" />
      <ul className="grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-lg text-indigo-600">
                <FontAwesomeIcon icon={link.icon} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold group-hover:text-indigo-700">
                  {link.title}
                  {link.count !== undefined && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {link.count} 件
                    </span>
                  )}
                </div>
                <div className="text-sm text-slate-500">{link.description}</div>
                <div className="font-mono text-xs text-slate-400">
                  {link.href}
                </div>
              </div>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="text-slate-300 group-hover:text-indigo-500"
              />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Page;
