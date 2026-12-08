import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal, Arrow, easeOut } from "./motion.jsx";
import { PAGES, AUDIT, POSTHOG_MD } from "./pages.js";
import { MAIL, REPO, FIELDS, TWIN_CODE, CURL, ROLE } from "./data.js";

const TEMPLATED = PAGES.filter((p) => p.t.includes("follow the prompts to sign in"));

export function Strip() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-ink px-4 py-2 text-center text-[12.5px] font-medium text-white">
      <span className="sm:hidden">Job sample by Dhruv Paleja · not Maintouch's site</span>
      <span className="hidden sm:inline">A job sample by Dhruv Paleja for Maintouch's Full-Stack Engineer role. Not Maintouch's site, not affiliated. Nothing here touches your servers.</span>
    </div>
  );
}

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-[34px] z-40 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-3">
          <img src="./img/wordmark-o.svg" alt="maintouch" className="h-[17px] w-auto" />
          <span className="truncate text-[13px] text-gray">× Dhruv Paleja</span>
        </a>
        <nav className="hidden items-center gap-7 text-[14px] text-ink2 md:flex">
          <a href="#xray" className="hover:text-orange">X-ray</a>
          <a href="#fix" className="hover:text-orange">The fix</a>
          <a href="#twins" className="hover:text-orange">Twins</a>
          <a href="#sitemap" className="hover:text-orange">Sitemap</a>
          <a href="#role" className="hover:text-orange">Role</a>
        </nav>
        <a href={MAIL} className="btn shrink-0 bg-orange !py-2 text-[14px] text-white hover:bg-orange2">Email Dhruv</a>
      </div>
    </header>
  );
}

const SHOTS = ["storyblok", "trustpilot", "webflow", "zendesk", "framer", "instagram", "reddit", "hotjar"];

export function Marquee() {
  const items = SHOTS.map((s) => PAGES.find((p) => p.s === s)).filter(Boolean);
  const row = [...items, ...items];
  return (
    <section aria-label="Your template connector pages" className="border-b border-line bg-paper2 py-8">
      <div className="mx-auto mb-5 flex max-w-[1280px] items-baseline justify-between gap-4 px-5 sm:px-8">
        <p className="text-[14px] text-ink2">Eight of them, as they look today.</p>
        <p className="mono hidden text-[12px] text-gray sm:block">screenshots of maintouch.com, {AUDIT.checked.slice(0, 10)}</p>
      </div>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
        <div className="marq flex w-max gap-5 pl-5">
          {row.map((p, i) => (
            <figure key={i} className="w-[300px] shrink-0 sm:w-[380px]">
              <div className="overflow-hidden border border-line bg-card">
                <img src={`./img/int-${p.s}.jpg`} alt={`${p.n} connector page on maintouch.com`} loading="lazy" className="block aspect-[16/10] w-full object-cover object-top" />
              </div>
              <figcaption className="mt-2 flex justify-between text-[12.5px] text-gray">
                <span>{p.n}</span><span className="mono"><span className="text-orange">{p.u}%</span> its own words</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- X-ray ----------
function useGrams() {
  return useMemo(() => {
    const count = new Map();
    const toks = PAGES.map((p) => p.t.toLowerCase().split(" "));
    toks.forEach((w) => {
      const seen = new Set();
      for (let i = 0; i + 5 <= w.length; i++) seen.add(w.slice(i, i + 5).join(" "));
      seen.forEach((g) => count.set(g, (count.get(g) ?? 0) + 1));
    });
    return { count, toks };
  }, []);
}

function marks(idx, G) {
  const w = G.toks[idx];
  const own = new Array(w.length).fill(false);
  for (let i = 0; i + 5 <= w.length; i++) {
    if (G.count.get(w.slice(i, i + 5).join(" ")) === 1) for (let k = i; k < i + 5; k++) own[k] = true;
  }
  return own;
}

export function XRay() {
  const G = useGrams();
  const [sel, setSel] = useState(PAGES.findIndex((p) => p.s === "storyblok"));
  const [q, setQ] = useState("");
  const p = PAGES[sel];
  const own = useMemo(() => marks(sel, G), [sel, G]);
  const words = p.t.split(" ");
  const hits = q ? PAGES.map((x, i) => [x, i]).filter(([x]) => (x.n + " " + x.s + " " + x.c).toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  const posthog = PAGES.findIndex((x) => x.s === "posthog");

  return (
    <section id="xray" className="border-b border-line">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end [&>*]:min-w-0">
          <h2 className="kin text-[clamp(2.2rem,5vw,4.2rem)]">X-ray a page.</h2>
          <p className="max-w-[520px] text-[16.5px] leading-relaxed text-ink2">
            Each bar is one of your {AUDIT.pages} connector pages, sorted by how much of its text no other connector page uses.
            {" "}<b className="text-ink">{AUDIT.under40}</b> sit under 40%. Click a bar, or search, to read that page with the shared phrases faded out.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <div className="relative border border-line bg-card p-4 sm:p-5">
            <div className="relative flex h-[120px] items-end gap-0 sm:h-[150px] sm:gap-[2px]" role="listbox" aria-label="Connector pages by share of own words">
              {PAGES.map((x, i) => (
                <button key={x.s} onClick={() => setSel(i)} aria-label={`${x.n}: ${x.u}% own words`} title={`${x.n} · ${x.u}%`}
                  className="group relative h-full min-w-0 flex-1 cursor-pointer outline-none">
                  <span className={`absolute inset-x-0 bottom-0 transition-colors ${i === sel ? "bg-ink" : x.u < 40 ? "bg-orange/70 group-hover:bg-orange" : "bg-ink/20 group-hover:bg-ink/50"}`}
                    style={{ height: `${Math.max(4, x.u)}%` }} />
                </button>
              ))}
              <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink/50" style={{ bottom: "40%" }}>
                <span className="mono absolute -top-5 right-0 bg-card px-1 text-[11px] text-gray">40%</span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[12px] text-gray">
              <span className="mono">← fewest own words</span>
              <span className="flex items-center gap-4">
                <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 bg-orange/70" />under 40%</span>
                <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 bg-ink/20" />40% and up</span>
              </span>
              <span className="mono">most →</span>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr] [&>*]:min-w-0">
          <Reveal delay={0.15}>
            <label className="block text-[13px] font-medium text-ink2" htmlFor="q">Find a connector</label>
            <div className="relative mt-2">
              <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="HubSpot, Slack, Reviews…"
                className="w-full border border-line bg-card px-3.5 py-3 text-[15px] outline-none placeholder:text-gray focus:border-orange" />
              {hits.length > 0 && (
                <ul className="absolute inset-x-0 top-full z-10 border border-t-0 border-line bg-card shadow-lg">
                  {hits.map(([x, i]) => (
                    <li key={x.s}>
                      <button onClick={() => { setSel(i); setQ(""); }} className="flex w-full justify-between px-3.5 py-2.5 text-left text-[14px] hover:bg-peach">
                        <span>{x.n}</span><span className="mono text-gray">{x.u}%</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <p className="text-[13px] text-gray">{p.c} · {p.w} words</p>
              <p className="kin mt-1 text-[2.4rem]">{p.n}</p>
              <p className="mt-2 text-[15px] text-ink2"><b className="text-orange">{p.u}%</b> of its 5-word phrases appear on no other connector page.</p>
              <p className="mt-2 text-[13px] leading-relaxed text-gray">Phrases that include the tool's own name count as its own, so even a pure template scores above zero.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button onClick={() => setSel(posthog)} className="btn border border-line bg-card !py-2 text-[13.5px] hover:border-ink">Compare: PostHog</button>
                <button onClick={() => setSel(PAGES.findIndex((x) => x.s === "storyblok"))} className="btn border border-line bg-card !py-2 text-[13.5px] hover:border-ink">Back to Storyblok</button>
              </div>
              <a href={`https://maintouch.com/integrations/${p.s}`} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] text-gray underline-offset-4 hover:text-orange hover:underline">
                Open the live page <Arrow className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="border border-line bg-card">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[12px] text-gray">
                <span className="mono truncate">/integrations/{p.s} · &lt;main&gt; text</span>
                <span className="flex shrink-0 items-center gap-3 pl-3">
                  <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-4 bg-orange/25 shadow-[inset_0_-2px_0_#ff6500]" />its own</span>
                  <span className="text-ink/30">shared</span>
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.p key={p.s} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                  className="xr scroll-thin max-h-[440px] overflow-y-auto px-4 py-5 text-[15.5px] leading-[1.75] sm:px-6" data-lenis-prevent>
                  {words.map((w, i) => <span key={i} className={own[i] ? "u" : "s"}>{w} </span>)}
                </motion.p>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ---------- The fix ----------
export function Fix() {
  return (
    <section id="fix" className="border-b border-line bg-card">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="max-w-[860px]">
          <p className="mono text-[12.5px] text-gray"><span className="text-orange">■</span> the fix is already on your site</p>
          <h2 className="kin mt-4 text-[clamp(2.2rem,5vw,4.2rem)]">Your PostHog page <span className="ser font-normal text-orange">is the brief.</span></h2>
          <p className="mt-6 max-w-[640px] text-[16.5px] leading-relaxed text-ink2">
            An agent asked “can Maintouch publish to Storyblok, and what does it need?” finds the same three steps it finds on {TEMPLATED.length - 1} other pages.
            The PostHog page answers it. Here is what that page has, and how many of the {TEMPLATED.length} templated pages have the same.
          </p>
        </Reveal>

        <div className="mt-12 border-t border-ink">
          <div className="hidden grid-cols-[1.1fr_1.2fr_1.2fr_0.6fr] gap-6 border-b border-line py-3 text-[12px] font-medium uppercase tracking-[0.08em] text-gray md:grid">
            <span>What the page says</span><span>PostHog page</span><span>Storyblok page (template)</span><span className="text-right">Of the 107</span>
          </div>
          {FIELDS.map(([k, good, bad, n], i) => (
            <Reveal key={k} delay={i * 0.05}>
              <div className="group grid gap-2 border-b border-line py-5 transition-colors hover:bg-peach/60 md:grid-cols-[1.1fr_1.2fr_1.2fr_0.6fr] md:gap-6 md:px-2 [&>*]:min-w-0">
                <p className="text-[17px] font-semibold">{k}</p>
                <p className="text-[15px] text-ink2"><span className="mr-2 font-semibold text-ink md:hidden">PostHog:</span>{good}</p>
                <p className="text-[15px] text-gray"><span className="mr-2 font-semibold text-ink md:hidden">Storyblok:</span>{bad}</p>
                <p className="mono text-[15px] md:text-right"><span className="text-orange">{n}</span></p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-10 grid gap-6 md:grid-cols-3 [&>*]:min-w-0">
          {[
            ["1", "Pull the facts from the connector itself", "Auth type, scopes, read or write: your app already knows these to run the connection. Render them on the page instead of a generic step list."],
            ["2", "One real question per page", "Start with the one buyers ask most: does it write to my tool? 93 of the templated pages have no questions block at all."],
            ["3", "Give every page a markdown twin", "Your llms.txt already points agents to index.md. The same layer can answer for all 368 URLs. That part is built, below."],
          ].map(([n, h, b]) => (
            <div key={n} className="border-t-2 border-orange pt-4">
              <p className="mono text-[13px] text-orange">0{n}</p>
              <p className="mt-2 text-[18px] font-semibold leading-snug">{h}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink2">{b}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

// ---------- Twins ----------
export function Twins() {
  const tabs = [["twin.ts", TWIN_CODE], ["terminal", CURL], ["posthog.md", POSTHOG_MD]];
  const [t, setT] = useState(0);
  return (
    <section id="twins" className="border-b border-line bg-ink text-white">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:py-28 [&>*]:min-w-0">
        <Reveal>
          <p className="mono text-[12.5px] text-white/50"><span className="text-orange">■</span> built, tested, in your stack</p>
          <h2 className="kin mt-4 text-[clamp(2.2rem,5vw,4rem)]">A markdown twin for <span className="ser font-normal text-orange">every</span> page.</h2>
          <p className="mt-6 text-[16.5px] leading-relaxed text-white/75">
            Your homepage has one: <span className="mono text-[14px] text-white">/index.md</span> answers 200. Your connector pages don't:
            {" "}<span className="mono text-[14px] text-white">/integrations/posthog.md</span> is a 404.
          </p>
          <p className="mt-4 text-[16.5px] leading-relaxed text-white/75">
            This is one Hono middleware. Ask for any path with <span className="mono text-[14px] text-white">.md</span> and it turns that page's
            {" "}<span className="mono text-[14px] text-white">&lt;main&gt;</span> into clean markdown. Every HTML page gets a
            {" "}<span className="mono text-[14px] text-white">Link</span> header pointing at its twin. No second copy to keep in sync.
          </p>
          <ul className="mt-7 space-y-2.5 text-[15px] text-white/80">
            <li className="flex gap-3"><span className="text-orange">→</span>TypeScript on Hono; runs on Node as it is</li>
            <li className="flex gap-3"><span className="text-orange">→</span>Two tests, both passing</li>
            <li className="flex gap-3"><span className="text-orange">→</span>The audit behind every number on this page is in the same repo</li>
          </ul>
          <a href={REPO} target="_blank" rel="noreferrer" className="btn mt-8 bg-orange text-white hover:bg-orange2">Read the code <Arrow className="h-4 w-4" /></a>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="border border-white/15 bg-[#141414]">
            <div className="flex border-b border-white/15" role="tablist">
              {tabs.map(([name], i) => (
                <button key={name} role="tab" aria-selected={t === i} onClick={() => setT(i)}
                  className={`mono relative px-4 py-3 text-[12.5px] transition-colors ${t === i ? "text-white" : "text-white/45 hover:text-white/80"}`}>
                  {name}
                  {t === i && <motion.span layoutId="tabline" className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-orange" />}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.pre key={t} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: easeOut }}
                className="mono scroll-thin h-[520px] overflow-auto px-5 py-5 text-[12.5px] leading-[1.7] text-white/85" data-lenis-prevent>
                {tabs[t][1]}
              </motion.pre>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------- Sitemap ----------
export function Sitemap() {
  const max = AUDIT.lastmod[0][1];
  return (
    <section id="sitemap" className="border-b border-line">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="max-w-[760px]">
          <p className="mono text-[12.5px] text-gray"><span className="text-orange">■</span> two small things the same run caught</p>
          <h2 className="kin mt-4 text-[clamp(2rem,4.4vw,3.6rem)]">Your sitemap, briefly.</h2>
        </Reveal>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal>
            <p className="text-[19px] font-semibold">One URL isn't valid as written.</p>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink2">It has raw spaces and capitals. The page works once it's encoded, so a crawler that encodes it gets there; a strict one drops it.</p>
            <div className="mono mt-5 overflow-x-auto border border-line bg-card px-4 py-3.5 text-[13px] leading-relaxed">
              <p className="text-gray">&lt;loc&gt;</p>
              <p className="whitespace-nowrap">https://maintouch.com/resources/<span className="bg-orange/20 text-orange2">Introducing Content Automation</span></p>
              <p className="text-gray">&lt;/loc&gt;</p>
            </div>
            <p className="mt-3 text-[14px] text-gray">Fix: slug it like the other 38 resources, with a 301 from the old path.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[19px] font-semibold">{AUDIT.lastmod[0][1]} of {AUDIT.urls} lastmod dates are today.</p>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink2">They look like the build date, not the day the page changed. When most dates move on every deploy, search engines stop trusting the field.</p>
            <div className="mt-5 space-y-2">
              {AUDIT.lastmod.map(([d, n]) => (
                <div key={d} className="grid grid-cols-[92px_1fr_36px] items-center gap-3 text-[13px]">
                  <span className="mono text-gray">{d}</span>
                  <div className="h-3 bg-paper2">
                    <motion.div className={`h-full ${n === max ? "bg-orange" : "bg-ink/30"}`} initial={{ width: 0 }} whileInView={{ width: `${(n / max) * 100}%` }}
                      viewport={{ once: true }} transition={{ duration: 1, ease: easeOut }} />
                  </div>
                  <span className="mono text-right">{n}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[14px] text-gray">Checked {AUDIT.checked.slice(0, 10)}. Fix: take lastmod from the content's own updated time.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Role ----------
export function Role() {
  return (
    <section id="role" className="border-b border-line bg-card">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:py-28 [&>*]:min-w-0">
        <Reveal>
          <p className="mono text-[12.5px] text-gray"><span className="text-orange">■</span> Full-Stack Engineer · remote</p>
          <h2 className="kin mt-4 text-[clamp(2.2rem,5vw,4rem)]">Why I'd fit <span className="ser font-normal text-orange">your</span> team.</h2>
          <p className="mt-6 text-[16.5px] leading-relaxed text-ink2">
            I'm Dhruv, a web engineer and SEO from Mumbai. You build agents that read sites for marketers. I like that problem from both sides.
          </p>
        </Reveal>
        <div className="border-t border-ink">
          {ROLE.map(([k, v], i) => (
            <Reveal key={k} delay={i * 0.05}>
              <div className="grid gap-1.5 border-b border-line py-5 sm:grid-cols-[220px_1fr] sm:gap-6 [&>*]:min-w-0">
                <p className="text-[16.5px] font-semibold">{k}</p>
                <p className="text-[15.5px] leading-relaxed text-ink2">{v}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Final() {
  return (
    <section className="relative overflow-hidden bg-orange text-white">
      <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(#fff_1.2px,transparent_1.3px)] [background-size:12px_12px] [mask-image:linear-gradient(to_left,black,transparent_60%)]" />
      <div className="relative mx-auto max-w-[1280px] px-5 py-24 sm:px-8 lg:py-32">
        <Reveal>
          <h2 className="kin max-w-[900px] text-[clamp(2.6rem,6.6vw,5.6rem)]">Want the twin layer running on maintouch.com?</h2>
          <p className="mt-6 max-w-[560px] text-[17px] leading-relaxed text-white/90">
            I can wire it in, or rewrite the connector page template from your connector data. A short call or a take-home both work for me.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={MAIL} className="btn bg-white text-ink hover:bg-ink hover:text-white">chindhru@gmail.com <Arrow className="h-4 w-4" /></a>
            <a href={REPO} target="_blank" rel="noreferrer" className="btn border border-white/60 text-white hover:bg-white/10">The code on GitHub</a>
          </div>
          <p className="mt-14 text-[12.5px] text-white/75">Made by Dhruv Paleja as a job sample. Every number comes from one public crawl of maintouch.com on {AUDIT.checked.slice(0, 10)}. Not affiliated with Maintouch.</p>
        </Reveal>
      </div>
    </section>
  );
}
