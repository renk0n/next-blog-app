# NextBlogApp.

Next.js (App Router) + Prisma + Supabase (PostgreSQL・認証) で作ったブログアプリです。
プログラミング3 の第10回までの内容 (Supabase へのDB移行・ログイン機能・ルートガード) を土台に、課題2 として管理画面 (投稿記事とカテゴリの CRUD) を作り込みました。管理用 API のログインチェック (第11回 2章) も入れています。

## 課題2 の提出ページ

| URL | 内容 |
| --- | --- |
| `/admin/categories` | カテゴリの一覧 (検索・並び替え・記事数の表示・編集ページへのリンク・削除) |
| `/admin/posts` | 投稿記事の一覧 (サムネイル・検索・カテゴリ絞り込み・並び替え・編集ページへのリンク・削除) |
| `/admin/posts/[id]` | 投稿記事の編集と削除 (react-hook-form + zod の入力チェック・本文プレビュー・画像プレビュー) |

その他: `/login` (ログイン)、`/admin` (管理画面のホーム)。`/admin` 以下はログインしていないと `/login` に移動します。

## 使っている技術

- Next.js 16 / React 19 / TypeScript
- Prisma 7 + Supabase PostgreSQL (@prisma/adapter-pg)
- Supabase Auth (@supabase/supabase-js) によるログイン
- Tailwind CSS v4 / Font Awesome
- react-hook-form + zod (入力チェック。フロントエンドと API で同じルールを共有)
- sonner (保存・削除の通知トースト)

## 動かし方

1. Supabase でプロジェクトとログイン用ユーザを作る (第10回 4.1・4.6)
2. `.env.example` をコピーして `.env` を作り、Supabase の値 (DATABASE_URL / DIRECT_URL / NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) を書く (第10回 4.2.5・4.7)
3. 次のコマンドを実行

```bash
npm install
npx prisma db push          # Supabase にテーブルを作成
npx prisma generate         # Prisma Client を生成
npx prisma db seed          # サンプルデータを投入
npm run dev
```

http://localhost:3000/login から Supabase で作ったユーザでログインすると、管理画面 (/admin) に入れます。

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

`/api/admin/*` は `Authorization` ヘッダにログイン時のアクセストークン (JWT) が必要で、ないときは 401 を返します。入力が不正なときは 400、存在しない id は 404、カテゴリ名の重複は 409 を返します。
