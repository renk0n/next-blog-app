import type { Metadata } from "next";
import "./globals.css";

import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
config.autoAddCss = false;

import { Toaster } from "sonner";
import Header from "@/app/_components/Header";

export const metadata: Metadata = {
  title: "NextBlogApp.",
  description: "Built to learn Next.js and modern web development.",
};

type Props = {
  children: React.ReactNode;
};

const RootLayout: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <html lang="ja">
      <body className="min-h-screen bg-slate-50 text-slate-800">
        <Header />
        <div className="mx-auto w-full max-w-4xl px-4 py-6">{children}</div>
        {/* 「保存しました」などの通知 (トースト) を表示する場所 */}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
};

export default RootLayout;
