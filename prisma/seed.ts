import { prisma } from "@/lib/prisma";

// 動作確認用のサンプルデータを投入する (npx prisma db seed)
// カバー画像は public/images/covers/ に置いてあるものを使う

// 今日から days 日前の日時
const daysAgo = (days: number, hour = 20): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const main = async () => {
  // 各テーブルから既存の全レコードを削除
  await prisma.postCategory.deleteMany();
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();

  // カテゴリデータの作成 (レコードのInsert)
  const names = [
    "TypeScript",
    "React",
    "Next.js",
    "Prisma",
    "Tailwind",
    "環境構築",
    "日記",
    "未使用カテゴリ",
  ];
  const c: Record<string, string> = {};
  for (const [i, name] of names.entries()) {
    const category = await prisma.category.create({
      data: { name, createdAt: daysAgo(40 - i), updatedAt: daysAgo(40 - i) },
    });
    c[name] = category.id;
  }

  // 投稿記事データの作成 (レコードのInsert)
  const posts = [
    {
      title: "Node.js と TypeScript の開発環境をつくった",
      content:
        "VS Code に <b>Prettier</b> と <b>ESLint</b> を入れて、保存したら自動で整形されるようにしました。<br/>tsx を使うと ts ファイルをそのまま実行できて便利です。",
      cover: "setup",
      categories: ["環境構築", "TypeScript"],
      days: 30,
    },
    {
      title: "const と let の使い分け",
      content:
        "再代入しない変数は <strong>const</strong> で宣言する。<br/>配列の要素を変えるときも、スプレッド構文で<em>新しい配列</em>を作るのが基本。",
      cover: "typescript",
      categories: ["TypeScript"],
      days: 25,
    },
    {
      title: "React の useState で TODO アプリ",
      content:
        "useState で配列を管理して、追加・完了・削除ができる TODO アプリを作りました。<br/>状態を直接書き換えずに、<u>イミュータブル</u>に更新するのがポイントです。",
      cover: "react",
      categories: ["React", "TypeScript"],
      days: 20,
    },
    {
      title: "Tailwind CSS でスマホ対応",
      content:
        "sm: や md: を付けるだけで画面幅ごとにレイアウトを切り替えられます。<br/>スマホでの見た目を先に作ってから PC 用を足すと楽でした。",
      cover: "tailwind",
      categories: ["Tailwind"],
      days: 14,
    },
    {
      title: "Next.js の App Router に入門",
      content:
        "フォルダ名がそのまま URL になるのが分かりやすい。<br/>[id] のようなフォルダで動的ルートも作れます。",
      cover: "nextjs",
      categories: ["Next.js", "React"],
      days: 9,
    },
    {
      title: "Prisma で SQLite のデータベースを操作",
      content:
        "schema.prisma にテーブルを定義して、findMany や create で CRUD 操作をしました。<br/>投稿記事とカテゴリは<b>中間テーブル</b>で多対多の関係になっています。",
      cover: "prisma",
      categories: ["Prisma", "Next.js"],
      days: 5,
    },
    {
      title: "ブログアプリの管理画面を作った",
      content:
        "投稿記事とカテゴリの一覧・編集・削除ができる管理画面を作りました。<br/>react-hook-form と zod で入力チェックもしています。",
      cover: "api",
      categories: ["Next.js", "React", "Prisma"],
      days: 1,
    },
    {
      title: "冬休みの目標",
      content:
        "資料を見ずに小さなアプリを1人で作れるようになりたい。<br/>毎日1時間はコードを書く！",
      cover: "diary",
      categories: [],
      days: 0,
    },
  ];

  for (const p of posts) {
    await prisma.post.create({
      data: {
        title: p.title,
        content: p.content,
        coverImageURL: `/images/covers/${p.cover}.jpg`,
        createdAt: daysAgo(p.days),
        updatedAt: daysAgo(p.days),
        categories: {
          create: p.categories.map((name) => ({ categoryId: c[name] })),
        },
      },
    });
  }

  console.log(
    `カテゴリ ${names.length} 件、投稿記事 ${posts.length} 件を作成しました`,
  );
};

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
