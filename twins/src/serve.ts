// Local demo: put the twin layer in front of any live site.
//   node src/serve.ts https://maintouch.com
//   curl localhost:8787/integrations/posthog.md
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { markdownTwins } from "./twin.ts";

const origin = process.argv[2] ?? "https://maintouch.com";
const app = new Hono();

app.use("*", markdownTwins({ origin, drop: ["[data-cookie-banner]"] }));

// Everything else: pass the HTML through untouched.
app.get("*", async (c) => {
  const r = await fetch(new URL(c.req.path, origin), { headers: { accept: "text/html" } });
  return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") ?? "text/html" } });
});

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port });
console.log(`twins for ${origin} on http://localhost:${port}`);

export default app;
