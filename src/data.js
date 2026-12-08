export const MAIL = "mailto:chindhru@gmail.com?subject=Maintouch%20connector%20pages";
export const REPO = "https://github.com/dhruvpaleja/maintouch-twins";

// What the PostHog page has that the 107 template pages don't. Counts come
// from twins/texts.json (the audit run), checked with a plain substring search.
export const FIELDS = [
  ["Steps written for that one tool", "API key, project ID, US or EU region.", "“Pick Storyblok and follow the prompts to sign in.”", "0 of 107"],
  ["Permissions it asks for", "Event definitions (read), Query (read).", "Not on the page.", "0 of 107"],
  ["Authentication and access level", "API key. Read-only.", "Not on the page.", "0 of 107"],
  ["Questions a buyer would ask", "“Does Maintouch write to PostHog? No.”", "Not on the page.", "14 of 107"],
];

export const TEMPLATE = [
  "Find the Connectors page in your Maintouch workspace.",
  "Pick {tool} and follow the prompts to sign in.",
  "Your agents can use the connection right away.",
];

export const TWIN_CODE = `// twins/src/twin.ts (simplified excerpt)
export function markdownTwins(opts: TwinOptions = {}): MiddlewareHandler {
  return async (c, next) => {
    const url = new URL(c.req.url);

    if (c.req.method === "GET" && url.pathname.endsWith(".md")) {
      const htmlPath = url.pathname.slice(0, -3) || "/";
      const r = await fetch(new URL(htmlPath, opts.origin ?? url));
      if (!r.ok) return c.text("Not found", 404);
      const md = toMarkdown(await r.text(), r.url, opts); // <main> -> markdown
      return c.body(md, 200, {
        "content-type": "text/markdown; charset=utf-8",
        "x-robots-tag": "noindex",           // HTML stays canonical
      });
    }

    await next();

    // Every HTML page now tells agents where its twin lives.
    if (c.res.headers.get("content-type")?.includes("text/html")) {
      c.res.headers.append("link",
        \`<\${url.pathname}.md>; rel="alternate"; type="text/markdown"\`);
    }
  };
}

// app.use("*", markdownTwins({ select: "main" }))`;

export const CURL = `$ curl -s -o /dev/null -w "%{http_code}" https://maintouch.com/index.md
200
$ curl -s -o /dev/null -w "%{http_code}" https://maintouch.com/integrations/posthog.md
404

# same request, with the twin layer in front (node src/serve.ts https://maintouch.com)
$ curl -i localhost:8787/integrations/posthog.md
HTTP/1.1 200 OK
content-type: text/markdown; charset=utf-8
link: <https://maintouch.com/integrations/posthog>; rel="canonical"

---
title: "PostHog Integration | Maintouch"
source: https://maintouch.com/integrations/posthog
---
# PostHog + Maintouch
...

$ curl -sI localhost:8787/integrations/posthog | grep link
link: </integrations/posthog.md>; rel="alternate"; type="text/markdown"

$ npm test
✔ keeps main, drops chrome, makes links absolute
✔ serves .md twins and advertises them on HTML
ℹ pass 2  ℹ fail 0`;

export const ROLE = [
  ["TypeScript and Hono", "The twin layer and the audit on this page are TypeScript on Hono, with tests. Node runs them as they are, no build step."],
  ["SEO and AEO from the inside", "Four years of SEO work. This page started as a crawl of your own sitemap, the way your agents would read it."],
  ["Shipping product end to end", "Five years building for the web. I built the Jyotish app at Soul Yatri, used by 5,000 astrologers."],
  ["Svelte and Postgres", "Happy to do your take-home in your stack, with AI, the way you asked."],
  ["Remote, US-Eastern overlap", "I work from Mumbai, can cover your mornings, and can join immediately."],
];
