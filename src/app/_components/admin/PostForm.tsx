"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faFloppyDisk,
  faPlus,
  faSpinner,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import {
  CONTENT_MAX,
  TITLE_MAX,
  postSchema,
  type PostFormValues,
} from "@/app/_lib/postSchema";
import { sanitizeContent } from "@/app/_lib/sanitize";
import type { Category } from "@/app/_types/Category";
import CoverImage from "@/app/_components/CoverImage";

type Props = {
  defaultValues: PostFormValues;
  categories: Category[];
  submitLabel: string;
  // 送信処理。成功したら true を返す (フォームの「未保存」状態をリセット)
  onSubmit: (values: PostFormValues) => Promise<boolean>;
  cancelHref: string;
};

// ラベル + 入力欄 + エラーメッセージ のまとまり
const Field: React.FC<{
  id: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  counter?: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, label, error, hint, counter, children }) => (
  <div className="space-y-1">
    <div className="flex items-end justify-between gap-2">
      <label htmlFor={id} className="font-bold text-slate-700">
        {label}
        <span className="ml-1 text-xs text-red-500">必須</span>
      </label>
      {counter}
    </div>
    {children}
    {error ? (
      <p
        id={`${id}-error`}
        role="alert"
        className="flex items-center gap-1 text-sm font-bold text-red-600"
      >
        <FontAwesomeIcon icon={faTriangleExclamation} />
        {error}
      </p>
    ) : (
      hint && <p className="text-xs text-slate-500">{hint}</p>
    )}
  </div>
);

// 文字数カウンタ (上限を超えると赤色)
const Counter: React.FC<{ length: number; max: number }> = ({
  length,
  max,
}) => (
  <span
    className={cn(
      "text-xs tabular-nums",
      length > max ? "font-bold text-red-600" : "text-slate-400",
    )}
  >
    {length} / {max}
  </span>
);

const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-lg border bg-white px-3 py-2",
    "focus:ring-2 focus:outline-none",
    hasError
      ? "border-red-400 focus:ring-red-200"
      : "border-slate-300 focus:border-indigo-400 focus:ring-indigo-100",
  );

// 投稿記事の入力フォーム (新規作成ページと編集ページで共通)
const PostForm: React.FC<Props> = (props) => {
  const { defaultValues, categories, submitLabel, onSubmit, cancelHref } =
    props;
  const formRef = useRef<HTMLFormElement>(null);
  const [contentTab, setContentTab] = useState<"edit" | "preview">("edit");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues,
    mode: "onTouched", // 一度フォーカスが外れた項目は、入力のたびに検証
  });

  // 入力中の値 (文字数カウンタやプレビューに使う)
  const [title, content, coverImageURL] = useWatch({
    control,
    name: ["title", "content", "coverImageURL"],
  });

  // 未保存の変更があるときにタブを閉じたり再読み込みしようとしたら警告
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Ctrl + S (Mac は ⌘ + S) で保存
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const submit = async (values: PostFormValues) => {
    const ok = await onSubmit(values);
    if (ok) reset(values); // 保存した内容を「変更なし」の基準にする
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(submit)}
      noValidate
      className="space-y-5"
    >
      <fieldset disabled={isSubmitting} className="space-y-5">
        {/* タイトル */}
        <Field
          id="title"
          label="タイトル"
          error={errors.title?.message}
          counter={<Counter length={title.length} max={TITLE_MAX} />}
        >
          <input
            id="title"
            type="text"
            autoComplete="off"
            placeholder="記事のタイトル"
            aria-invalid={!!errors.title}
            aria-describedby="title-error"
            className={inputClass(!!errors.title)}
            {...register("title")}
          />
        </Field>

        {/* 本文 (編集とプレビューをタブで切り替え) */}
        <Field
          id="content"
          label="本文"
          error={errors.content?.message}
          hint={
            <>
              使えるHTMLタグ: &lt;b&gt; &lt;strong&gt; &lt;i&gt; &lt;em&gt;
              &lt;u&gt; &lt;br&gt;
            </>
          }
          counter={<Counter length={content.length} max={CONTENT_MAX} />}
        >
          <div
            className="mb-1 flex gap-1 text-sm"
            role="tablist"
            aria-label="本文の表示切り替え"
          >
            {(["edit", "preview"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={contentTab === tab}
                onClick={() => setContentTab(tab)}
                className={cn(
                  "rounded-md px-3 py-1 font-bold",
                  contentTab === tab
                    ? "bg-slate-800 text-white"
                    : "text-slate-500 hover:bg-slate-100",
                )}
              >
                {tab === "edit" ? "編集" : "プレビュー"}
              </button>
            ))}
          </div>
          <textarea
            id="content"
            rows={10}
            placeholder="記事の本文"
            aria-invalid={!!errors.content}
            aria-describedby="content-error"
            className={cn(
              inputClass(!!errors.content),
              contentTab === "preview" && "hidden",
            )}
            {...register("content")}
          />
          {contentTab === "preview" && (
            <div
              className="min-h-62 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 break-all"
              dangerouslySetInnerHTML={{
                __html:
                  sanitizeContent(content) ||
                  '<span class="text-slate-400">(本文が空です)</span>',
              }}
            />
          )}
        </Field>

        {/* カバーイメージ (入力した URL の画像をその場でプレビュー) */}
        <Field
          id="coverImageURL"
          label="カバーイメージ (URL)"
          error={errors.coverImageURL?.message}
          hint="入力すると下にプレビューが表示されます"
        >
          <input
            id="coverImageURL"
            type="url"
            autoComplete="off"
            placeholder="https://example.com/image.jpg"
            aria-invalid={!!errors.coverImageURL}
            aria-describedby="coverImageURL-error"
            className={inputClass(!!errors.coverImageURL)}
            {...register("coverImageURL")}
          />
          <div className="relative mt-2 aspect-video w-full overflow-hidden rounded-lg border border-slate-200 sm:w-80">
            <CoverImage
              src={coverImageURL.trim()}
              alt="カバーイメージのプレビュー"
            />
          </div>
        </Field>

        {/* カテゴリ (タップで ON/OFF を切り替えるボタン) */}
        <fieldset className="space-y-1">
          <legend className="mb-1 font-bold text-slate-700">
            カテゴリ
            <span className="ml-1 text-xs font-normal text-slate-500">
              (複数選択できます)
            </span>
          </legend>
          {categories.length === 0 ? (
            <p className="text-sm text-slate-500">
              選択できるカテゴリがありません。
            </p>
          ) : (
            <Controller
              name="categoryIds"
              control={control}
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const isSelected = field.value.includes(category.id);
                    return (
                      <button
                        key={category.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          field.onChange(
                            isSelected
                              ? field.value.filter((id) => id !== category.id)
                              : [...field.value, category.id],
                          )
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-sm font-bold transition-colors",
                          isSelected
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : "border-slate-300 bg-white text-slate-600 hover:border-indigo-300",
                        )}
                      >
                        <FontAwesomeIcon
                          icon={isSelected ? faCheck : faPlus}
                          className="mr-1 text-xs"
                        />
                        {category.name}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          )}
          <Link
            href="/admin/categories/new"
            target="_blank"
            className="inline-block pt-1 text-xs text-indigo-600 underline"
          >
            カテゴリを新しく作る (別タブ)
          </Link>
        </fieldset>
      </fieldset>

      {/* 操作ボタン */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
        {isDirty && (
          <span className="mr-auto text-xs font-bold text-amber-600">
            ● 未保存の変更があります
          </span>
        )}
        <Link
          href={cancelHref}
          onClick={(e) => {
            if (isDirty && !window.confirm("変更を破棄して戻りますか？")) {
              e.preventDefault();
            }
          }}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          キャンセル
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          title="Ctrl + S でも保存できます"
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FontAwesomeIcon
            icon={isSubmitting ? faSpinner : faFloppyDisk}
            className={cn("mr-1", isSubmitting && "animate-spin")}
          />
          {isSubmitting ? "保存中..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default PostForm;
