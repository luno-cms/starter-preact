import { useEffect, useState } from "preact/hooks";
import { Link } from "preact-router/match";
import { createBrowserLuno, formSetSlug } from "../lib/luno";
import {
  formatDate,
  LIST_WITH_SNAPSHOT_QUERY,
  pickCategory,
  pickExcerpt,
  pickListThumbnail,
  pickTitle,
  type ListItemPublished,
} from "../lib/snapshot";
import { SiteShell } from "../components/SiteShell";
import type { PublicEntryListItem } from "@luno-cms/sdk";

export function BlogPage() {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<PublicEntryListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const luno = createBrowserLuno();
        const out = await luno.entries.list(formSetSlug, {
          page,
          limit: 9,
          extraQuery: LIST_WITH_SNAPSHOT_QUERY,
        });
        if (!cancelled) {
          setItems(out.items);
          setTotal(out.total);
          setErr(null);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const pages = Math.max(1, Math.ceil(total / 9));
  const luno = (() => {
    try {
      return createBrowserLuno();
    } catch {
      return null;
    }
  })();

  return (
    <SiteShell>
      <section class="page-hero">
        <h1>記事一覧</h1>
        <p>LUNO で公開した記事を Preact から取得して表示しています。</p>
      </section>

      {err ? <p class="alert-error">{err}</p> : null}

      <div class="page-meta">
        <span>{total} 件</span>
        <span>·</span>
        <span>
          {page} / {pages} ページ
        </span>
      </div>

      {items.length === 0 && !err ? (
        <div class="empty-state">公開済みの記事がありません。LUNO 管理画面で記事を公開してください。</div>
      ) : (
        <ul class="post-grid">
          {items.map((row) => {
            const published = row.published as ListItemPublished;
            const snap = published.snapshot ?? {};
            const title = pickTitle(snap) || row.entry.slug;
            const excerpt = pickExcerpt(snap);
            const category = pickCategory(snap);
            const thumbUrl = pickListThumbnail(published, luno ?? undefined);

            return (
              <li key={row.entry.id} class="post-card">
                <Link href={`/blog/${encodeURIComponent(row.entry.slug)}`} class="post-card__link">
                  <div class="post-card__thumb">{thumbUrl ? <img src={thumbUrl} alt="" /> : null}</div>
                  <div class="post-card__body">
                    <div class="post-card__meta">
                      {category ? <span class="badge">{category}</span> : null}
                      <time datetime={row.published.updatedAt}>{formatDate(row.published.updatedAt)}</time>
                    </div>
                    <h2 class="post-card__title">{title}</h2>
                    {excerpt ? <p class="post-card__excerpt">{excerpt}</p> : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <nav class="pagination" aria-label="Pagination">
        <button type="button" class={page <= 1 ? "is-disabled" : ""} disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
          ← 前へ
        </button>
        <button type="button" class={page >= pages ? "is-disabled" : ""} disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
          次へ →
        </button>
      </nav>
    </SiteShell>
  );
}
