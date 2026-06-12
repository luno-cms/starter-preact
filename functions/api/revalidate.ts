/**
 * Cloudflare Pages Function — `POST /api/revalidate`
 * Pages プロジェクトの環境変数に `LUNO_REVALIDATE_SECRET` を設定してください。
 */
type Env = { LUNO_REVALIDATE_SECRET?: string };

type PagesCtx<E> = { request: Request; env: E };
type PagesFn<E> = (ctx: PagesCtx<E>) => Response | Promise<Response>;

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  const bytes = new Uint8Array(sig);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

async function verify(raw: string, sigHeader: string | null, secret: string): Promise<boolean> {
  if (!sigHeader) return false;
  const m = /^sha256=([0-9a-f]+)$/i.exec(sigHeader.trim());
  if (!m) return false;
  const expected = await hmacSha256Hex(secret, raw);
  return timingSafeEqualHex(expected.toLowerCase(), m[1].toLowerCase());
}

export const onRequestPost: PagesFn<Env> = async (context) => {
  const secret = context.env.LUNO_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return new Response("LUNO_REVALIDATE_SECRET not configured", { status: 500 });
  }
  const raw = await context.request.text();
  const sig = context.request.headers.get("x-luno-signature");
  if (!(await verify(raw, sig, secret))) {
    return new Response("invalid signature", { status: 401 });
  }
  try {
    JSON.parse(raw);
  } catch {
    return new Response("invalid json", { status: 400 });
  }
  return new Response(JSON.stringify({ ok: true, edge: true }), {
    headers: { "Content-Type": "application/json" },
  });
};
