"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFloppyDisk,
  faSpinner,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { categorySchema } from "@/app/_lib/categorySchema";

type FormValues = z.infer<typeof categorySchema>;

type Props = {
  defaultName: string;
  // 重複チェック用: 既にある (自分以外の) カテゴリ名
  existingNames: string[];
  submitLabel: string;
  onSubmit: (name: string) => Promise<boolean>;
};

// カテゴリ名の入力フォーム (新規作成ページと編集ページで共通)
const CategoryNameForm: React.FC<Props> = (props) => {
  const { defaultName, existingNames, submitLabel, onSubmit } = props;

  // 共通ルール + 「同じ名前が既にないか」のルールを追加
  const schema = categorySchema.refine(
    ({ name }) => !existingNames.includes(name.trim()),
    { message: "同じ名前のカテゴリが既に存在します", path: ["name"] },
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: defaultName },
    mode: "onChange",
  });

  const submit = async ({ name }: FormValues) => {
    if (await onSubmit(name)) reset({ name });
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-3">
      <div className="space-y-1">
        <label htmlFor="name" className="font-bold text-slate-700">
          カテゴリの名前
          <span className="ml-1 text-xs text-red-500">必須</span>
        </label>
        <input
          id="name"
          type="text"
          autoComplete="off"
          placeholder="2〜16文字"
          aria-invalid={!!errors.name}
          disabled={isSubmitting}
          className={cn(
            "w-full rounded-lg border bg-white px-3 py-2",
            "focus:ring-2 focus:outline-none",
            errors.name
              ? "border-red-400 focus:ring-red-200"
              : "border-slate-300 focus:ring-indigo-100",
          )}
          {...register("name")}
        />
        {errors.name && (
          <p
            role="alert"
            className="flex items-center gap-1 text-sm font-bold text-red-600"
          >
            <FontAwesomeIcon icon={faTriangleExclamation} />
            {errors.name.message}
          </p>
        )}
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FontAwesomeIcon
            icon={isSubmitting ? faSpinner : faFloppyDisk}
            className={cn("mr-1", isSubmitting && "animate-spin")}
          />
          {submitLabel}
        </button>
      </div>
    </form>
  );
};

export default CategoryNameForm;
