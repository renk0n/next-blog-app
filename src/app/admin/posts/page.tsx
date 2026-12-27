"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faMagnifyingGlass,
  faNewspaper,
  faPen,
  faPlus,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import { useAuth } from "@/app/_hooks/useAuth";
import type { PostListItem } from "@/app/_types/PostApi";
import type { Category } from "@/app/_types/Category";
import { requestApi, toErrorMessage } from "@/app/_lib/apiClient";
import { toPlainText } from "@/app/_lib/sanitize";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import CategoryChip from "@/app/_components/CategoryChip";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import CoverImage from "@/app/_components/CoverImage";
import ErrorMessage from "@/app/_components/ErrorMessage";
import Loading from "@/app/_components/Loading";

// 並び替えの種類
const sortOptions = {
  newest: "投稿日が新しい順",
  oldest: "投稿日が古い順",
  updated: "更新日が新しい順",
  title: "タイトル順",
} as const;
type SortKey = keyof typeof sortOptions;

const compareBy: Record<SortKey, (a: PostListItem, b: PostListItem) => number> =
  {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
    title: (a, b) => a.title.localeCompare(b.title, "ja"),
  };

// カテゴリの絞り込みで「すべて」「カテゴリなし」を表す値
const ALL = "__all__";
const NONE = "__none__";

// 投稿記事の一覧 /admin/posts
const Page: React.FC = () => {
  // 管理用 API に送るアクセストークン (ログイン時に Supabase が発行した JWT)
  const { token } = useAuth();
  const result = useApiData<PostListItem[]>("/api/posts");
  const categoriesResult = useApiData<Category[]>("/api/categories");

  const [keyword, setKeyword] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(ALL);
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<PostListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 削除済みを除き、キーワード・カテゴリで絞り込んで、並び替えた投稿記事
  const posts = useMemo(() => {
    const word = keyword.trim().toLowerCase();
    return (result?.data ?? [])
      .filter((p) => !deletedIds.includes(p.id))
      .filter(
        (p) =>
          p.title.toLowerCase().includes(word) ||
          toPlainText(p.content).toLowerCase().includes(word),
      )
      .filter((p) => {
        if (categoryFilter === ALL) return true;
        if (categoryFilter === NONE) return p.categories.length === 0;
        return p.categories.some(
          ({ category }) => category.id === categoryFilter,
        );
      })
      .toSorted(compareBy[sortKey]);
  }, [result, deletedIds, keyword, categoryFilter, sortKey]);

  const totalCount = (result?.data?.length ?? 0) - deletedIds.length;
  const isFiltered = keyword.trim() !== "" || categoryFilter !== ALL;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await requestApi(
        `/api/admin/posts/${deleteTarget.id}`,
        {
          method: "DELETE",
        },
        token,
      );
      setDeletedIds((ids) => [...ids, deleteTarget.id]);
      toast.success(`「${deleteTarget.title}」を削除しました`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(toErrorMessage(error, "投稿記事の削除に失敗しました"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main>
      <AdminPageHeader
        title="投稿記事の一覧"
        description={
          result?.data
            ? isFiltered
              ? `全 ${totalCount} 件中 ${posts.length} 件を表示`
              : `全 ${totalCount} 件の投稿記事`
            : "投稿記事の管理"
        }
        action={
          <Link
            href="/admin/posts/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <FontAwesomeIcon icon={faPlus} className="mr-1" />
            新規作成
          </Link>
        }
      />

      {/* 検索・絞り込み・並び替え */}
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <span className="sr-only">タイトル・本文で検索</span>
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="タイトル・本文で検索"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
          />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <label>
            <span className="sr-only">カテゴリで絞り込み</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
            >
              <option value={ALL}>すべてのカテゴリ</option>
              {categoriesResult?.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value={NONE}>カテゴリなし</option>
            </select>
          </label>
          <label>
            <span className="sr-only">並び替え</span>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
            >
              {Object.entries(sortOptions).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!result && <Loading />}
      {result?.error && <ErrorMessage message={result.error} />}

      {result?.data && totalCount === 0 && (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          <FontAwesomeIcon icon={faNewspaper} className="mb-2 text-3xl" />
          <p className="mb-3">投稿記事はまだありません。</p>
          <Link
            href="/admin/posts/new"
            className="font-bold text-indigo-600 underline"
          >
            最初の記事を書く
          </Link>
        </div>
      )}

      {result?.data && totalCount > 0 && posts.length === 0 && (
        <p className="py-8 text-center text-slate-500">
          条件に一致する投稿記事はありません。
        </p>
      )}

      <ul className="space-y-3">
        {posts.map((post) => (
          <li
            key={post.id}
            className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-indigo-200"
          >
            {/* サムネイル */}
            <Link
              href={`/admin/posts/${post.id}`}
              className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg sm:w-40"
              tabIndex={-1}
              aria-hidden="true"
            >
              <CoverImage src={post.coverImageURL} alt="" />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <Link
                href={`/admin/posts/${post.id}`}
                className="line-clamp-2 font-bold break-all hover:text-indigo-700 hover:underline"
              >
                {post.title}
              </Link>
              <p className="mt-0.5 hidden text-sm text-slate-500 sm:line-clamp-1">
                {toPlainText(post.content)}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {post.categories.length > 0 ? (
                  post.categories.map(({ category }) => (
                    <CategoryChip key={category.id} name={category.name} />
                  ))
                ) : (
                  <span className="text-xs text-slate-400">カテゴリなし</span>
                )}
              </div>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 pt-1">
                <div className="text-xs text-slate-500">
                  投稿 {dayjs(post.createdAt).format("YYYY/MM/DD")}
                  {post.updatedAt !== post.createdAt && (
                    <span className="ml-2">
                      更新 {dayjs(post.updatedAt).format("YYYY/MM/DD HH:mm")}
                    </span>
                  )}
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/posts/${post.id}`}
                    target="_blank"
                    aria-label={`${post.title}を公開ページで見る`}
                    title="公開ページで見る"
                    className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                  </Link>
                  <Link
                    href={`/admin/posts/${post.id}`}
                    aria-label={`${post.title}を編集`}
                    title="編集"
                    className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <FontAwesomeIcon icon={faPen} />
                  </Link>
                  <button
                    type="button"
                    aria-label={`${post.title}を削除`}
                    title="削除"
                    onClick={() => setDeleteTarget(post)}
                    className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <FontAwesomeIcon icon={faTrashCan} />
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="投稿記事を削除しますか？"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        「
        <span className="font-bold text-slate-800">{deleteTarget?.title}</span>
        」を削除します。この操作は取り消せません。
      </ConfirmDialog>
    </main>
  );
};

export default Page;
