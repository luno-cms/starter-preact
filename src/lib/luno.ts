import { LunoClient } from "@luno-cms/sdk";

/** LUNO フォームセット slug（`VITE_LUNO_FORM_SET_SLUG`。旧名 `VITE_LUNO_BLOG_FORM_SET_SLUG` も可） */
export const formSetSlug =
  import.meta.env.VITE_LUNO_FORM_SET_SLUG?.trim() ||
  import.meta.env.VITE_LUNO_BLOG_FORM_SET_SLUG?.trim() ||
  "blog";

export function createBrowserLuno(): LunoClient {
  const apiUrl = import.meta.env.VITE_LUNO_API_URL?.trim();
  if (!apiUrl) throw new Error("Missing VITE_LUNO_API_URL");
  const apiKey = import.meta.env.VITE_LUNO_PUBLIC_API_KEY?.trim();
  return new LunoClient({ apiUrl, apiKey: apiKey || undefined });
}
