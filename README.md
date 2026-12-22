# NextBlogApp.

Next.js (App Router) + Prisma + SQLite で作ったブログアプリです。
プログラミング3 の第09回までの内容を土台に、課題2 として管理画面 (投稿記事とカテゴリの CRUD) を作り込みました。

## 課題2 の提出ページ

| URL | 内容 |
| --- | --- |
| `/admin/categories` | カテゴリの一覧 (検索・並び替え・記事数の表示・編集ページへのリンク・削除) |
| `/admin/posts` | 投稿記事の一覧 (サムネイル・検索・カテゴリ絞り込み・並び替え・編集ページへのリンク・削除) |
| `/admin/posts/[id]` | 投稿記事の編集と削除 (react-hook-form + zod の入力チェック・本文プレビュー・画像プレビュー) |

## 使っている技術

- Next.js 16 / React 19 / TypeScript
- Prisma 7 + SQLite (better-sqlite3)
- Tailwind CSS v4 / Font Awesome
- react-hook-form + zod (入力チェック。フロントエンドと API で同じルールを共有)
- sonner (保存・削除の通知トースト)

## 動かし方

```bash
npm install
cp .env.example .env        # Windows の場合は copy .env.example .env
npx prisma db push          # dev.db (SQLite) を作成
npx prisma generate         # Prisma Client を生成
npx prisma db seed          # サンプルデータを投入
npm run dev
```

http://localhost:3000 を開きます。管理画面は http://localhost:3000/admin/posts です。

## API

| エンドポイント | メソッド | 処理 |
| --- | --- | --- |
| `/api/categories` | GET | カテゴリの一覧 (記事数 `_count.posts` つき) |
| `/api/admin/categories` | POST | カテゴリを追加 |
| `/api/admin/categories/[id]` | PUT / DELETE | カテゴリの名前変更 / 削除 |
| `/api/posts` | GET | 投稿記事の一覧 |
| `/api/posts/[id]` | GET | 投稿記事 (単体) |
| `/api/admin/posts` | POST | 投稿記事を追加 |
| `/api/admin/posts/[id]` | PUT / DELETE | 投稿記事の更新 / 削除 |

入力が不正なときは 400、存在しない id は 404、カテゴリ名の重複は 409 を返します。
