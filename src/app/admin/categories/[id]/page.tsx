"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import { useAuth } from "@/app/_hooks/useAuth";
import type { CategoryListItem } from "@/app/_types/Category";
import { requestApi, toErrorMessage } from "@/app/_lib/apiClient";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import CategoryNameForm from "@/app/_components/admin/CategoryNameForm";
import ConfirmDialog from "@/app/_components/ConfirmDialog";
import ErrorMessage from "@/app/_components/ErrorMessage";
import Loading from "@/app/_components/Loading";

// カテゴリの編集・削除 /admin/categories/[id]
const Page: React.FC = () => {
  // 管理用 API に送るアクセストークン (ログイン時に Supabase が発行した JWT)
  const { token } = useAuth();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const result = useApiData<CategoryListItem[]>("/api/categories");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const category = result?.data?.find((c) => c.id === id);
  const apiUrl = `/api/admin/categories/${encodeURIComponent(id)}`;

  const handleUpdate = async (name: string): Promise<boolean> => {
    try {
      await requestApi(
        apiUrl,
        {
          method: "PUT",
          body: JSON.stringify({ name }),
        },
        token,
      );
      toast.success(`カテゴリの名前を「${name}」に変更しました`);
      router.push("/admin/categories");
      return true;
    } catch (error) {
      toast.error(toErrorMessage(error, "カテゴリの名前変更に失敗しました"));
      return false;
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await requestApi(apiUrl, { method: "DELETE" }, token);
      toast.success(`カテゴリ「${category?.name}」を削除しました`);
      router.replace("/admin/categories");
    } catch (error) {
      toast.error(toErrorMessage(error, "カテゴリの削除に失敗しました"));
      setIsDeleting(false);
    }
  };

  return (
    <main>
      <Link
        href="/admin/categories"
        className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-700"
      >
        <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
        カテゴリの一覧に戻る
      </Link>
      <AdminPageHeader title="カテゴリの編集" />

      {result?.error && <ErrorMessage message={result.error} />}
      {!result && <Loading />}
      {result?.data && !category && (
        <ErrorMessage message="指定された id のカテゴリは存在しません。" />
      )}
      {result?.data && category && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <p className="mb-3 text-sm text-slate-500">
              このカテゴリは {category._count.posts}{" "}
              件の投稿記事に付いています。
            </p>
            <CategoryNameForm
              defaultName={category.name}
              existingNames={result.data
                .filter((c) => c.id !== id)
                .map((c) => c.name)}
              submitLabel="名前を変更"
              onSubmit={handleUpdate}
            />
          </section>

          <section className="rounded-xl border border-red-200 bg-red-50/50 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <div className="mb-3 sm:mb-0">
              <h2 className="font-bold text-red-700">このカテゴリを削除</h2>
              <p className="text-sm text-slate-600">
                削除したカテゴリは元に戻せません。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="w-full shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 sm:w-auto"
            >
              <FontAwesomeIcon icon={faTrashCan} className="mr-1" />
              カテゴリを削除
            </button>
          </section>
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="カテゴリを削除しますか？"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteDialogOpen(false)}
      >
        <p>
          カテゴリ「
          <span className="font-bold text-slate-800">{category?.name}</span>
          」を削除します。この操作は取り消せません。
        </p>
        {category && category._count.posts > 0 && (
          <p className="mt-2 rounded-lg bg-amber-50 p-2 text-amber-800">
            {category._count.posts} 件の投稿記事から、このカテゴリが外れます
            (記事自体は削除されません)。
          </p>
        )}
      </ConfirmDialog>
    </main>
  );
};

export default Page;
