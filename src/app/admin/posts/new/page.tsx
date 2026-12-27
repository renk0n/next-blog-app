"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import { useAuth } from "@/app/_hooks/useAuth";
import type { Category } from "@/app/_types/Category";
import type { PostFormValues } from "@/app/_lib/postSchema";
import { requestApi, toErrorMessage } from "@/app/_lib/apiClient";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import PostForm from "@/app/_components/admin/PostForm";
import ErrorMessage from "@/app/_components/ErrorMessage";
import Loading from "@/app/_components/Loading";

// 投稿記事の新規作成 /admin/posts/new
const Page: React.FC = () => {
  // 管理用 API に送るアクセストークン (ログイン時に Supabase が発行した JWT)
  const { token } = useAuth();
  const router = useRouter();
  const categoriesResult = useApiData<Category[]>("/api/categories");

  const handleCreate = async (values: PostFormValues): Promise<boolean> => {
    try {
      const post = await requestApi<{ id: string; title: string }>(
        "/api/admin/posts",
        { method: "POST", body: JSON.stringify(values) },
        token,
      );
      toast.success(`「${post.title}」を投稿しました`);
      router.push(`/posts/${post.id}`); // 投稿記事の詳細ページに移動
      return true;
    } catch (error) {
      toast.error(toErrorMessage(error, "投稿記事の作成に失敗しました"));
      return false;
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
      <AdminPageHeader title="投稿記事の新規作成" />

      {categoriesResult?.error && (
        <ErrorMessage message={categoriesResult.error} />
      )}
      {!categoriesResult && <Loading />}
      {categoriesResult?.data && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <PostForm
            defaultValues={{
              title: "",
              content: "",
              coverImageURL: "",
              categoryIds: [],
            }}
            categories={categoriesResult.data}
            submitLabel="記事を投稿"
            onSubmit={handleCreate}
            cancelHref="/admin/posts"
          />
        </section>
      )}
    </main>
  );
};

export default Page;
