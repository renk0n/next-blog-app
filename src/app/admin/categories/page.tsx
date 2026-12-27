"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { cn } from "cn";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faPen,
  faPlus,
  faTag,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import { useAuth } from "@/app/_hooks/useAuth";
import type { CategoryListItem } from "@/app/_types/Category";
import { requestApi, toErrorMessage } from "@/app/_lib/apiClient";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import ErrorMessage from "@/app/_components/ErrorMessage";
import Loading from "@/app/_components/Loading";

// 並び替えの種類
const sortOptions = {
  newest: "作成日が新しい順",
  name: "名前順",
  postCount: "記事数が多い順",
} as const;
type SortKey = keyof typeof sortOptions;

// 並び替えの比較関数
const compareBy: Record<
  SortKey,
  (a: CategoryListItem, b: CategoryListItem) => number
> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  name: (a, b) => a.name.localeCompare(b.name, "ja"),
  postCount: (a, b) => b._count.posts - a._count.posts,
};

// カテゴリの一覧 /admin/categories
const Page: React.FC = () => {
  // 管理用 API に送るアクセストークン (ログイン時に Supabase が発行した JWT)
  const { token } = useAuth();
  const result = useApiData<CategoryListItem[]>("/api/categories");

  const [keyword, setKeyword] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  // 削除が完了したカテゴリの id (再取得せずに一覧から取り除くため)
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  // 削除しようとしているカテゴリ (確認ダイアログに表示)
  const [deleteTarget, setDeleteTarget] = useState<CategoryListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  // 削除済みを除き、検索キーワードで絞り込んで、並び替えたカテゴリ
  const categories = useMemo(() => {
    const word = keyword.trim().toLowerCase();
    return (result?.data ?? [])
      .filter((c) => !deletedIds.includes(c.id))
      .filter((c) => c.name.toLowerCase().includes(word))
      .toSorted(compareBy[sortKey]);
  }, [result, deletedIds, keyword, sortKey]);

  const totalCount = (result?.data?.length ?? 0) - deletedIds.length;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await requestApi(
        `/api/admin/categories/${deleteTarget.id}`,
        {
          method: "DELETE",
        },
        token,
      );
      setDeletedIds((ids) => [...ids, deleteTarget.id]);
      toast.success(`カテゴリ「${deleteTarget.name}」を削除しました`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(toErrorMessage(error, "カテゴリの削除に失敗しました"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main>
      <AdminPageHeader
        title="カテゴリの一覧"
        description={
          result?.data ? `全 ${totalCount} 件のカテゴリ` : "カテゴリの管理"
        }
        action={
          <Link
            href="/admin/categories/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <FontAwesomeIcon icon={faPlus} className="mr-1" />
            新規作成
          </Link>
        }
      />

      {/* 検索と並び替え */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">カテゴリ名で検索</span>
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="カテゴリ名で検索"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          並び替え
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-2"
          >
            {Object.entries(sortOptions).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!result && <Loading />}
      {result?.error && <ErrorMessage message={result.error} />}

      {result?.data && totalCount === 0 && (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          <FontAwesomeIcon icon={faTag} className="mb-2 text-3xl" />
          <p className="mb-3">カテゴリはまだありません。</p>
          <Link
            href="/admin/categories/new"
            className="font-bold text-indigo-600 underline"
          >
            最初のカテゴリを作成する
          </Link>
        </div>
      )}

      {result?.data && totalCount > 0 && categories.length === 0 && (
        <p className="py-8 text-center text-slate-500">
          「{keyword}」に一致するカテゴリはありません。
        </p>
      )}

      {categories.length > 0 && (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <FontAwesomeIcon icon={faTag} />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="font-bold break-all hover:text-indigo-700 hover:underline"
                >
                  {category.name}
                </Link>
                <div className="flex flex-wrap gap-x-3 text-xs text-slate-500">
                  <span>
                    作成日 {dayjs(category.createdAt).format("YYYY/MM/DD")}
                  </span>
                  <span>
                    更新日 {dayjs(category.updatedAt).format("YYYY/MM/DD")}
                  </span>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
                  category._count.posts > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500",
                )}
                title="このカテゴリが付いている投稿記事の数"
              >
                {category._count.posts} 記事
              </span>
              <div className="flex shrink-0 gap-1">
                <Link
                  href={`/admin/categories/${category.id}`}
                  aria-label={`${category.name}を編集`}
                  title="編集"
                  className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <FontAwesomeIcon icon={faPen} />
                </Link>
                <button
                  type="button"
                  aria-label={`${category.name}を削除`}
                  title="削除"
                  onClick={() => setDeleteTarget(category)}
                  className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  <FontAwesomeIcon icon={faTrashCan} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="カテゴリを削除しますか？"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        <p>
          カテゴリ「
          <span className="font-bold text-slate-800">{deleteTarget?.name}</span>
          」を削除します。この操作は取り消せません。
        </p>
        {deleteTarget && deleteTarget._count.posts > 0 && (
          <p className="mt-2 rounded-lg bg-amber-50 p-2 text-amber-800">
            このカテゴリが付いている {deleteTarget._count.posts}{" "}
            件の投稿記事から、カテゴリが外れます (記事自体は削除されません)。
          </p>
        )}
      </ConfirmDialog>
    </main>
  );
};

export default Page;
