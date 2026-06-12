# LUNO starter — Preact + Vite (CSR)

`/blog` で一覧、`/blog/:slug` で詳細をブラウザから `@luno-cms/sdk` で取得する軽量 SPA です。

## Cloudflare Pages へのデプロイ

[![Deploy to Cloudflare Pages](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/luno-cms/starter-preact)

> デプロイ後、Cloudflare Pages のダッシュボードで環境変数を設定してください。

## セットアップ手順

### 1. LUNO 側（フォームセット + API キー）

詳細: [`luno/SETUP.md`](./luno/SETUP.md)（Preact は `VITE_` プレフィックス付き env）

| 状況 | やること |
|------|----------|
| **既にフォームがある**（お客様の声、ニュース等） | slug を確認 → `VITE_LUNO_FORM_SET_SLUG` に設定。新規作成不要 |
| **これから作る** | **フォームを作成** → テンプレート **「ブログ」** → 任意の **スラッグ** で作成 |
| **`blueprint.json` を使いたい** | 管理画面に JSON アップロードはない。上記テンプレートが同等。CLI は `hcms form apply` |

### 2. 公開 API キー

**設定 → 公開 API キー** で `luno_pub_…` を発行。

### 3. Webhook（本番キャッシュ更新）

- URL: `https://<サイト>/api/revalidate`
- イベント: `entry.published`
- signing secret → `LUNO_REVALIDATE_SECRET`（Cloudflare Pages Functions 用）

### 4. 環境変数

`.env.example` を `.env` にコピー:

```bash
VITE_LUNO_API_URL=https://your-api.luno.app
VITE_LUNO_PUBLIC_API_KEY=luno_pub_xxxxxxxx
VITE_LUNO_FORM_SET_SLUG=testimonials    # blog でなくて OK
LUNO_REVALIDATE_SECRET=
```

### 5. 起動

```bash
npm install && npm run dev
```

## 環境変数

| 変数 | 説明 |
|------|------|
| `VITE_LUNO_API_URL` | テナントの API URL |
| `VITE_LUNO_PUBLIC_API_KEY` | 公開 API キー（`luno_pub_…`） |
| `VITE_LUNO_FORM_SET_SLUG` | LUNO のフォームセット slug（旧 `VITE_LUNO_BLOG_FORM_SET_SLUG` も可。未設定時 `blog`） |
| `LUNO_REVALIDATE_SECRET` | Webhook の signing secret |

## Webhook

- **ローカル**: Vite のミドルウェアが `POST /api/revalidate` を受け、HMAC を検証します。
- **Cloudflare Pages**: `functions/api/revalidate.ts` が自動デプロイされます。

## SDK

```ts
import { LunoClient } from '@luno-cms/sdk'

const luno = new LunoClient({ apiUrl: import.meta.env.VITE_LUNO_API_URL })
const { items } = await luno.entries.list(import.meta.env.VITE_LUNO_FORM_SET_SLUG, { page: 1, limit: 10 })
```
