import preact from "@preact/preset-vite";
import { defineConfig, loadEnv } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const parts: Buffer[] = [];
    req.on("data", (c) => parts.push(c as Buffer));
    req.on("end", () => resolve(Buffer.concat(parts).toString("utf8")));
    req.on("error", reject);
  });
}

function spaFallbackPlugin() {
  return {
    name: "spa-fallback",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" || !req.url) {
          next();
          return;
        }
        const path = req.url.split("?")[0] ?? "";
        if (
          path.startsWith("/api/") ||
          path.startsWith("/src/") ||
          path.startsWith("/@") ||
          path.startsWith("/node_modules/") ||
          path.includes(".")
        ) {
          next();
          return;
        }
        if (path === "/" || path.startsWith("/blog")) {
          req.url = "/" + (req.url.includes("?") ? `?${req.url.split("?")[1]}` : "");
        }
        next();
      });
    },
  };
}

function lunoRevalidatePlugin() {
  return {
    name: "luno-revalidate-dev",
    configureServer(server) {
      server.middlewares.use("/api/revalidate", async (req: IncomingMessage, res: ServerResponse, next) => {
        if (req.method !== "POST") {
          next();
          return;
        }
        const env = loadEnv(server.config.mode, process.cwd(), "");
        const secret = env.LUNO_REVALIDATE_SECRET?.trim();
        const raw = await readBody(req);
        const sig = (req.headers["x-luno-signature"] as string | undefined) ?? null;
        const { verifyLunoWebhookSignature } = await import("./src/lib/verify-luno-webhook.js");
        if (!(await verifyLunoWebhookSignature(raw, sig, secret))) {
          res.statusCode = 401;
          res.end("invalid signature");
          return;
        }
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ ok: true, dev: true }));
      });
    },
  };
}

export default defineConfig({
  appType: "spa",
  plugins: [preact(), spaFallbackPlugin(), lunoRevalidatePlugin()],
});
