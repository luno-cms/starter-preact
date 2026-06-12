# LUNO 側の準備

Preact スターターを動かす前に、**フォームセット（記事の入れ物）** と **公開 API キー** を用意します。

> 環境変数は `VITE_` プレフィックス付き（`VITE_LUNO_FORM_SET_SLUG` 等）。以下の `LUNO_FORM_SET_SLUG` は `.env` 上では `VITE_LUNO_FORM_SET_SLUG` と読み替えてください。

## 用語

| 用語 | 意味 | 例 |
|------|------|-----|
| **フォームセット slug** | LUNO 内のコンテンツ種別 ID。`.env` の `LUNO_FORM_SET_SLUG` と **同じ文字列** | `blog`, `testimonials`, `news` |
| **`blueprint.json`** | このフォルダの参考 JSON（フィールド構成のサンプル） | タイトル・本文・サムネ等 |
| **サイトの URL パス** | アプリの `/blog` など。**slug とは別物** | `/blog`, `/voices` |

> **注意:** 管理画面に「JSON をアップロードしてインポート」機能は **ありません**。

---

## すでにフォームセットがある場合

「お客様の声」「ニュース」など **既に LUNO で運用中** なら、新規作成は不要です。

1. 管理画面 → **フォーム一覧** で対象フォームを開く
2. **スラッグ** を確認（フォームセット編集画面の「スラッグ」欄）
3. `.env` に設定:

```bash
LUNO_FORM_SET_SLUG=testimonials   # 手順 2 の slug をそのまま
```

4. 記事が **1 件以上「公開」** されていることを確認

`blog` という名前である必要は **ありません**。

---

## これから新規に作る場合

1. 管理画面 → **フォームを作成**（初回はウェルカム画面のテンプレート選択でも可）
2. テンプレート **「ブログ」** を選ぶ  
   - このフォルダの `blueprint.json` と **同じフィールド構成**
3. モーダルで入力:
   - **フォームセット名** … 表示名（例: `お客様の声`）
   - **スラッグ** … API 用 ID（例: `testimonials`）。英小文字・数字・ハイフンのみ
4. **作成** → 記事を登録し **公開**
5. `.env` の `LUNO_FORM_SET_SLUG` を手順 3 のスラッグと一致させる

テンプレートのデフォルト slug は `blog` ですが、**作成時に任意の slug に変更して問題ありません**。

---

## CLI で blueprint を適用する（開発者向け）

```bash
hcms form apply --blueprint luno/blueprint.json
```

管理 API への認証が必要です。作成後、slug を `.env` に合わせてください。

---

## 公開 API キー

1. 管理画面 → **設定** → **公開 API キー**
2. `luno_pub_…` を発行 → `.env` の `LUNO_PUBLIC_API_KEY`

**サイトに埋込 → SDK** パネルから slug 入り `.env` をコピーすることもできます。

---

## slug と URL パスを混同しない

| 設定 | 役割 |
|------|------|
| `LUNO_FORM_SET_SLUG=testimonials` | LUNO API が **どのフォームセット** の記事を返すか |
| アプリの `/blog` ルート | **ブラウザの URL**。変えたい場合はルート定義をリネーム（LUNO とは独立） |

例: slug は `testimonials` のまま、サイト URL だけ `/voices` にしたい → `.env` は `testimonials`、ルーティングだけ変更。
