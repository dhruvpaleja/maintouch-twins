// Sitemap audit for agent readability.
//   node src/audit.ts https://maintouch.com/sitemap.xml [--section /integrations/] [--out report.json]
//
// 1. Sitemap hygiene: URLs that are not valid as written, and how many
//    <lastmod> values are just the build date.
// 2. Template overlap: for every page in a section, the share of its
//    5-word phrases that no other page in that section uses.
// 3. Twin coverage: does /<path>.md answer with markdown?
import { parseHTML } from "linkedom";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const sitemap = args[0] ?? "https://maintouch.com/sitemap.xml";
const section = args.includes("--section") ? args[args.indexOf("--section") + 1] : "/integrations/";
const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : "report.json";
const UA = { "user-agent": "twins-audit/1.0 (+https://github.com/dhruvpaleja/maintouch-twins)" };

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const res: R[] = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; res[k] = await fn(items[k]); } }));
  return res;
}

const xml = await (await fetch(sitemap, { headers: UA })).text();
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: (m[1].match(/<loc>([\s\S]*?)<\/loc>/)?.[1] ?? "").trim(),
  lastmod: (m[1].match(/<lastmod>([\s\S]*?)<\/lastmod>/)?.[1] ?? "").trim().slice(0, 10),
}));

// 1. Hygiene
const invalid = entries.filter((e) => /[\s"<>{}|\\^`]/.test(e.loc) || /[A-Z]/.test(new URL(e.loc.replace(/ /g, "%20")).pathname))
  .map((e) => e.loc);
const byDate: Record<string, number> = {};
for (const e of entries) byDate[e.lastmod || "none"] = (byDate[e.lastmod || "none"] ?? 0) + 1;
const lastmod = Object.entries(byDate).sort((a, b) => b[1] - a[1]);

// 2. Template overlap in one section
const pages = entries.filter((e) => new URL(e.loc.replace(/ /g, "%20")).pathname.startsWith(section));
const texts = await pool(pages, 10, async (p) => {
  const html = await (await fetch(p.loc.replace(/ /g, "%20"), { headers: UA })).text();
  const { document } = parseHTML(html);
  const main = document.querySelector("main") ?? document.body;
  main.querySelectorAll("script,style,noscript,svg").forEach((el: Element) => el.remove());
  return { url: p.loc, text: (main.textContent ?? "").replace(/\s+/g, " ").trim() };
});
const grams = (t: string) => { const w = t.toLowerCase().split(" "); const s = new Set<string>(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(" ")); return s; };
const sets = texts.map((t) => grams(t.text));
const seen = new Map<string, number>();
for (const s of sets) for (const g of s) seen.set(g, (seen.get(g) ?? 0) + 1);
const overlap = texts.map((t, i) => {
  const s = sets[i]; let unique = 0; for (const g of s) if (seen.get(g) === 1) unique++;
  return { url: t.url, words: t.text.split(" ").length, uniquePct: Math.round((100 * unique) / Math.max(1, s.size)) };
}).sort((a, b) => a.uniquePct - b.uniquePct);

// 3. Twin coverage (sample)
const sample = [entries[0], ...pages.slice(0, 5)].filter(Boolean);
const twins = await pool(sample, 5, async (e) => {
  const u = new URL(e.loc.replace(/ /g, "%20")); const md = (u.pathname === "/" ? "/index" : u.pathname.replace(/\/$/, "")) + ".md";
  const r = await fetch(new URL(md, u), { headers: UA });
  return { page: e.loc, twin: md, status: r.status, markdown: (r.headers.get("content-type") ?? "").includes("markdown") };
});

const report = {
  sitemap, checked: new Date().toISOString(), urls: entries.length,
  hygiene: { invalid, lastmod },
  overlap: { section, pages: overlap.length, under40: overlap.filter((o) => o.uniquePct < 40).length, rows: overlap },
  twins,
};
writeFileSync(out, JSON.stringify(report, null, 2));
if (args.includes("--texts")) writeFileSync(args[args.indexOf("--texts") + 1], JSON.stringify(texts));
console.log(`${entries.length} URLs. ${invalid.length} invalid as written. Top lastmod: ${lastmod.slice(0, 3).map(([d, n]) => `${d} x${n}`).join(", ")}`);
console.log(`${section}: ${overlap.length} pages, ${report.overlap.under40} with under 40% words of their own`);
console.log(`twins: ${twins.filter((t) => t.markdown).length}/${twins.length} answer with markdown`);
