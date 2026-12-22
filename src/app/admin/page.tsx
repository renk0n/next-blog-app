import { redirect } from "next/navigation";

// /admin にアクセスしたときは投稿記事の管理画面に移動
const Page = () => {
  redirect("/admin/posts");
};

export default Page;
