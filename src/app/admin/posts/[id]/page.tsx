"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import dayjs from "dayjs";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faChevronLeft,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import { useAuth } from "@/app/_hooks/useAuth";
import type { Category } from "@/app/_types/Category";
import type { PostDetail } from "@/app/_types/PostApi";
import type { PostFormValues } from "@/app/_lib/postSchema";
import { requestApi, toErrorMessage } from "@/app/_lib/apiClient";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import PostForm from "@/app/_components/admin/PostForm";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import ErrorMessage from "@/app/_components/ErrorMessage";
import Loading from "@/app/_components/Loading";

// 投稿記事の編集・削除 /admin/posts/[id]
const Page: React.FC = () => {
  // 管理用 API に送るアクセストークン (ログイン時に Supabase が発行した JWT)
  const { token } = useAuth();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const postResult = useApiData<PostDetail>(
    `/api/posts/${encodeURIComponent(id)}`,
  );
  const categoriesResult = useApiData<Category[]>("/api/categories");

  // 保存に成功したら、画面上の「更新日時」も新しくする
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const apiUrl = `/api/admin/posts/${encodeURIComponent(id)}`;
  const error = postResult?.error || categoriesResult?.error;
  const post = postResult?.data;
  const categories = categoriesResult?.data;

  // 「保存」の処理
  const handleUpdate = async (values: PostFormValues): Promise<boolean> => {
    try {
      const updated = await requestApi<{ title: string; updatedAt: string }>(
        apiUrl,
        { method: "PUT", body: JSON.stringify(values) },
        token,
      );
      setUpdatedAt(updated.updatedAt);
      toast.success(`「${updated.title}」を保存しました`, {
        action: {
          label: "記事を見る",
          onClick: () => router.push(`/posts/${id}`),
        },
      });
      return true;
    } catch (err) {
      toast.error(toErrorMessage(err, "投稿記事の更新に失敗しました"));
      return false;
    }
  };

  // 「削除」の処理
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await requestApi(apiUrl, { method: "DELETE" }, token);
      toast.success(`「${post?.title}」を削除しました`);
      router.replace("/admin/posts");
    } catch (err) {
      toast.error(toErrorMessage(err, "投稿記事の削除に失敗しました"));
      setIsDeleting(false);
    }
  };

  return (
    <main>
      <Link
        href="/admin/posts"
        className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-700"
      >
        <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
        投稿記事の一覧に戻る
      </Link>

      <AdminPageHeader
        title="投稿記事の編集"
        description="内容を変更して「保存」を押してください"
        action={
          post && (
            <Link
              href={`/posts/${post.id}`}
              target="_blank"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="mr-1"
              />
              公開ページを見る
            </Link>
          )
        }
      />

      {error && <ErrorMessage message={error} />}
      {!error && !(post && categories) && <Loading />}

      {post && categories && (
        <div className="space-y-6">
          {/* 記事の情報 */}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
            <dt className="text-slate-500">投稿日時</dt>
            <dd>{dayjs(post.createdAt).format("YYYY/MM/DD HH:mm")}</dd>
            <dt className="text-slate-500">最終更新</dt>
            <dd>
              {dayjs(updatedAt ?? post.updatedAt).format("YYYY/MM/DD HH:mm")}
            </dd>
            <dt className="text-slate-500">記事ID</dt>
            <dd className="font-mono text-xs break-all text-slate-600">
              {post.id}
            </dd>
          </dl>

          {/* 編集フォーム */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <PostForm
              key={post.id}
              defaultValues={{
                title: post.title,
                content: post.content,
                coverImageURL: post.coverImageURL,
                categoryIds: post.categories.map(({ category }) => category.id),
              }}
              categories={categories}
              submitLabel="保存"
              onSubmit={handleUpdate}
              cancelHref="/admin/posts"
            />
          </section>

          {/* 削除 (誤操作を防ぐため、フォームと離して配置) */}
          <section className="rounded-xl border border-red-200 bg-red-50/50 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <div className="mb-3 sm:mb-0">
              <h2 className="font-bold text-red-700">この記事を削除</h2>
              <p className="text-sm text-slate-600">
                削除した記事は元に戻せません。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="w-full shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 sm:w-auto"
            >
              <FontAwesomeIcon icon={faTrashCan} className="mr-1" />
              記事を削除
            </button>
          </section>
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="投稿記事を削除しますか？"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      >
        「<span className="font-bold text-slate-800">{post?.title}</span>
        」を削除します。この操作は取り消せません。
      </ConfirmDialog>
    </main>
  );
};

export default Page;
