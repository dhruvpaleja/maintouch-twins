// Markdown twins for any HTML site, as one Hono middleware.
//
//   GET /integrations/posthog      -> your normal HTML, plus a Link header
//                                     pointing at the twin
//   GET /integrations/posthog.md   -> the same page's <main> as clean
//                                     markdown (text/markdown), for agents
//
// It reads the HTML your app (or an origin) already renders, so there is
// nothing to keep in sync by hand.

import type { MiddlewareHandler } from "hono";
import { parseHTML } from "linkedom";
import TurndownService from "turndown";

export type TwinOptions = {
  /** Where to get the HTML. Defaults to the app itself (next()). */
  origin?: string;
  /** CSS selector for the content to keep. */
  select?: string;
  /** Selectors to drop before converting (nav chrome, CTAs, forms). */
  drop?: string[];
  /** Seconds to let a CDN cache the twin. */
  maxAge?: number;
};

const DEFAULT_DROP = ["script", "style", "noscript", "svg", "form", "button", "iframe", "[aria-hidden=true]"];

export function toMarkdown(html: string, url: string, opts: TwinOptions = {}): string | null {
  const { document } = parseHTML(html);
  const root = document.querySelector(opts.select ?? "main") ?? document.body;
  if (!root) return null;
  for (const sel of [...DEFAULT_DROP, ...(opts.drop ?? [])]) {
    root.querySelectorAll(sel).forEach((el: Element) => el.remove());
  }
  // Make links and images absolute so the twin works on its own.
  root.querySelectorAll("a[href]").forEach((a: Element) => {
    try { a.setAttribute("href", new URL(a.getAttribute("href")!, url).href); } catch {}
  });
  root.querySelectorAll("img[src]").forEach((i: Element) => {
    try { i.setAttribute("src", new URL(i.getAttribute("src")!, url).href); } catch {}
  });

  const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
  td.remove(["head", "meta", "link"] as any);
  let body = td.turndown(root.innerHTML)
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\s*\[\s*\]\([^)]*\)\s*$/gm, "") // empty links left by icon buttons
    .trim();

  const title = document.querySelector("title")?.textContent?.trim() ?? "";
  const desc = document.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ?? "";
  const head = [`---`, `title: ${JSON.stringify(title)}`, desc && `description: ${JSON.stringify(desc)}`, `source: ${url}`, `---`]
    .filter(Boolean).join("\n");
  return `${head}\n\n${body}\n`;
}

export function markdownTwins(opts: TwinOptions = {}): MiddlewareHandler {
  return async (c, next) => {
    const url = new URL(c.req.url);

    if (c.req.method === "GET" && url.pathname.endsWith(".md") && url.pathname !== "/index.md") {
      const htmlPath = url.pathname.slice(0, -3) || "/";
      let html: string;
      if (opts.origin) {
        const r = await fetch(new URL(htmlPath, opts.origin), { headers: { accept: "text/html" } });
        if (!r.ok) return c.text("Not found", 404);
        html = await r.text();
      } else {
        // Ask our own app for the HTML route.
        const r = await (c as any).env?.ASSETS?.fetch?.(new URL(htmlPath, url)) ??
          await fetch(new URL(htmlPath, url), { headers: { accept: "text/html" } });
        if (!r.ok) return c.text("Not found", 404);
        html = await r.text();
      }
      const md = toMarkdown(html, new URL(htmlPath, opts.origin ?? url).href, opts);
      if (!md) return c.text("Not found", 404);
      return c.body(md, 200, {
        "content-type": "text/markdown; charset=utf-8",
        "cache-control": `public, max-age=${opts.maxAge ?? 3600}`,
        "x-robots-tag": "noindex", // the HTML page stays the canonical one
        link: `<${new URL(htmlPath, opts.origin ?? url).href}>; rel="canonical"`,
      });
    }

    await next();

    // Tell agents the twin exists, on every HTML response.
    const type = c.res.headers.get("content-type") ?? "";
    if (type.includes("text/html") && c.res.status === 200) {
      const twin = (url.pathname === "/" ? "/index" : url.pathname.replace(/\/$/, "")) + ".md";
      c.res.headers.append("link", `<${twin}>; rel="alternate"; type="text/markdown"`);
    }
  };
}
