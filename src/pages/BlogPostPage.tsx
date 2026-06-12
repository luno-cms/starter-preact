import { useEffect, useState } from "preact/hooks";
import { Link } from "preact-router/match";
import { createBrowserLuno, formSetSlug } from "../lib/luno";
import {
  bodyToHtml,
  formatDate,
  pickCategory,
  pickTags,
  pickTitle,
  resolveThumbnailUrl,
} from "../lib/snapshot";
import { SiteShell } from "../components/SiteShell";
import type { PublicPublishedEntry } from "@luno-cms/sdk";

export function BlogPostPage({ slug }: { slug?: string }) {
  const [entry, setEntry] = useState<PublicPublishedEntry | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      try {
        const luno = createBrowserLuno();
        const e = await luno.entries.get(formSetSlug, slug);
        if (!cancelled) {
          setEntry(e);
          setErr(null);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const snap = (entry?.published.snapshot ?? {}) as Record<string, unknown>;
  const title = pickTitle(snap);
  const category = pickCategory(snap);
  const tags = pickTags(snap);
  const html = bodyToHtml(snap.body);

  let thumbUrl: string | null = null;
  if (snap.thumbnail) {
    try {
      thumbUrl = resolveThumbnailUrl(snap.thumbnail, createBrowserLuno());
    } catch {
      thumbUrl = null;
    }
  }

  return (
    <SiteShell>
      {!entry && !err ? <div class="empty-state">読み込み中…</div> : null}
      {err ? <p class="alert-error">{err}</p> : null}
      {entry ? (
        <article>
          <p class="article-back">
            <Link href="/blog">← 記事一覧</Link>
          </p>

          <header class="article-header">
            <h1>{title}</h1>
            <div class="article-meta">
              {category ? <span class="badge">{category}</span> : null}
              <time datetime={entry.published.updatedAt}>
                更新 {formatDate(entry.published.updatedAt)}
              </time>
            </div>
            {tags.length > 0 ? (
              <ul class="tag-list" style={{ marginTop: "0.75rem" }}>
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            ) : null}
          </header>

          {thumbUrl ? (
            <figure class="article-cover">
              <img src={thumbUrl} alt="" />
            </figure>
          ) : null}

          {html ? <div class="prose" dangerouslySetInnerHTML={{ __html: html }} /> : <div class="empty-state">本文フィールド（body）が空です。</div>}
        </article>
      ) : null}
    </SiteShell>
  );
}
