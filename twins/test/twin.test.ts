import { test } from "node:test";
import assert from "node:assert/strict";
import { Hono } from "hono";
import { markdownTwins, toMarkdown } from "../src/twin.ts";

const page = `<html><head><title>PostHog Integration</title><meta name="description" content="Attribution"></head>
<body><nav>menu</nav><main><h1>PostHog + Maintouch</h1><p>Read <a href="/integrations/gsc">GSC</a></p>
<button>Start</button><script>x()</script></main></body></html>`;

test("keeps main, drops chrome, makes links absolute", () => {
  const md = toMarkdown(page, "https://example.com/integrations/posthog")!;
  assert.match(md, /^---\ntitle: "PostHog Integration"/);
  assert.match(md, /# PostHog \+ Maintouch/);
  assert.match(md, /\(https:\/\/example\.com\/integrations\/gsc\)/);
  assert.doesNotMatch(md, /menu|Start|x\(\)/);
});

test("serves .md twins and advertises them on HTML", async () => {
  const origin = new Hono().get("*", (c) => c.html(page));
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((u: any, i: any) => origin.request(String(u), i)) as any;
  try {
    const app = new Hono();
    app.use("*", markdownTwins({ origin: "https://example.com" }));
    app.get("*", (c) => c.html(page));
    const md = await app.request("https://example.com/integrations/posthog.md");
    assert.equal(md.status, 200);
    assert.match(md.headers.get("content-type")!, /text\/markdown/);
    const html = await app.request("https://example.com/integrations/posthog");
    assert.match(html.headers.get("link")!, /<\/integrations\/posthog\.md>; rel="alternate"; type="text\/markdown"/);
  } finally {
    globalThis.fetch = realFetch;
  }
});
