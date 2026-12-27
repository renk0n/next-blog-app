"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";
import { useApiData } from "@/app/_hooks/useApiData";
import { useAuth } from "@/app/_hooks/useAuth";
import type { Category } from "@/app/_types/Category";
import { requestApi, toErrorMessage } from "@/app/_lib/apiClient";
import AdminPageHeader from "@/app/_components/admin/AdminPageHeader";
import CategoryNameForm from "@/app/_components/admin/CategoryNameForm";
import CategoryChip from "@/app/_components/CategoryChip";
import ErrorMessage from "@/app/_components/ErrorMessage";
import Loading from "@/app/_components/Loading";

// カテゴリの新規作成 /admin/categories/new
const Page: React.FC = () => {
  // 管理用 API に送るアクセストークン (ログイン時に Supabase が発行した JWT)
  const { token } = useAuth();
  const router = useRouter();
  const result = useApiData<Category[]>("/api/categories");

  const handleCreate = async (name: string): Promise<boolean> => {
    try {
      await requestApi(
        "/api/admin/categories",
        {
          method: "POST",
          body: JSON.stringify({ name }),
        },
        token,
      );
      toast.success(`カテゴリ「${name}」を作成しました`);
      router.push("/admin/categories");
      return true;
    } catch (error) {
      toast.error(toErrorMessage(error, "カテゴリの作成に失敗しました"));
      return false;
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
      <AdminPageHeader title="カテゴリの新規作成" />

      {result?.error && <ErrorMessage message={result.error} />}
      {!result && <Loading />}
      {result?.data && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <CategoryNameForm
              defaultName=""
              existingNames={result.data.map((c) => c.name)}
              submitLabel="作成"
              onSubmit={handleCreate}
            />
          </section>
          {result.data.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-bold text-slate-500">
                既存のカテゴリ
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {result.data.map((c) => (
                  <CategoryChip key={c.id} name={c.name} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
};

export default Page;
