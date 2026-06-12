import { Link } from "preact-router/match";
import type { ComponentChildren } from "preact";

export function SiteShell({ children }: { children: ComponentChildren }) {
  return (
    <>
      <header class="site-header">
        <div class="site-header__inner">
          <Link href="/blog" class="site-logo">
            LUNO <span>Blog</span>
          </Link>
          <nav class="site-nav" aria-label="Main">
            <Link href="/blog">記事一覧</Link>
          </nav>
        </div>
      </header>
      <main class="site-main">{children}</main>
      <footer class="site-footer">
        Powered by{" "}
        <a href="https://luno.app" target="_blank" rel="noopener noreferrer">
          LUNO
        </a>
      </footer>
    </>
  );
}
