"use client";
import type { PostListItem } from "@/app/_types/PostApi";
import dayjs from "dayjs";
import Link from "next/link";
import { toPlainText } from "@/app/_lib/sanitize";
import CategoryChip from "@/app/_components/CategoryChip";
import CoverImage from "@/app/_components/CoverImage";

type Props = {
  post: PostListItem;
};

// トップページの投稿記事カード
const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  return (
    <Link
      href={`/posts/${post.id}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative aspect-[3/1] overflow-hidden">
        <CoverImage
          src={post.coverImageURL}
          alt=""
          className="transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="space-y-1.5 p-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <time dateTime={post.createdAt}>
            {dayjs(post.createdAt).format("YYYY/MM/DD")}
          </time>
          {post.categories.map(({ category }) => (
            <CategoryChip key={category.id} name={category.name} />
          ))}
        </div>
        <h2 className="text-lg font-bold group-hover:text-indigo-700">
          {post.title}
        </h2>
        <p className="line-clamp-2 text-sm text-slate-600">
          {toPlainText(post.content)}
        </p>
      </div>
    </Link>
  );
};

export default PostSummary;
