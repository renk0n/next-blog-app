"use client";
import { useApiData } from "@/app/_hooks/useApiData";
import { useParams } from "next/navigation"; // ◀ 注目

import type { PostDetail } from "@/app/_types/PostApi";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";

import DOMPurify from "isomorphic-dompurify";
import dayjs from "dayjs";

// 投稿記事の詳細表示 /posts/[id]
const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const result = useApiData<PostDetail>(`/api/posts/${encodeURIComponent(id)}`);

  if (result?.error) {
    return <div role="alert">{result.error}</div>;
  }

  if (!result?.data) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  const post = result.data;
  const coverImageURL = /^(https?:\/\/|\/(?!\/))/i.test(post.coverImageURL)
    ? post.coverImageURL
    : undefined;

  // HTMLコンテンツのサニタイズ
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main className="mx-auto max-w-2xl">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">{post.title}</h1>
        <time
          dateTime={post.createdAt}
          className="block text-sm text-slate-500"
        >
          {dayjs(post.createdAt).format("YYYY/MM/DD HH:mm")}
        </time>
        <div className="flex flex-wrap gap-2">
          {post.categories.map(({ category }) => (
            <span
              key={category.id}
              className="rounded-md border border-slate-400 px-2 text-sm text-slate-600"
            >
              {category.name}
            </span>
          ))}
        </div>
        {coverImageURL && (
          <Image
            src={coverImageURL}
            alt={`${post.title}のカバー画像`}
            width={1280}
            height={720}
            unoptimized
            className="h-auto w-full rounded-xl"
          />
        )}
        <div
          className="leading-relaxed break-all"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </div>
    </main>
  );
};

export default Page;
