"use client";
import { useApiData } from "@/app/_hooks/useApiData";
import type { PostListItem } from "@/app/_types/PostApi";
import PostSummary from "@/app/_components/PostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  const result = useApiData<PostListItem[]>("/api/posts");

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

  return (
    <main className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">新着記事</h1>
      <div className="space-y-4">
        {result.data.length === 0 && <p>投稿記事はまだありません。</p>}
        {result.data.map((post) => (
          <PostSummary key={post.id} post={post} />
        ))}
      </div>
    </main>
  );
};

export default Page;
