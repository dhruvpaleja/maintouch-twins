import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { easeOut, Arrow } from "./motion.jsx";
import { PAGES, AUDIT } from "./pages.js";

const TEMPLATED = PAGES.filter((p) => p.t.includes("follow the prompts to sign in"));

function Line({ children, d }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: d, ease: easeOut }}>
        {children}
      </motion.span>
    </span>
  );
}

// Live element: the one sentence 107 pages share, with the tool name swapping.
function Template() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((x) => (x + 1) % TEMPLATED.length), 1300);
    return () => clearInterval(id);
  }, [reduce]);
  const p = TEMPLATED[i];
  return (
    <div className="border border-line bg-card">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[12px] text-gray">
        <span className="mono truncate">maintouch.com/integrations/<span className="text-ink">{p.s}</span></span>
        <span className="mono shrink-0 pl-3 tabular-nums">{String(i + 1).padStart(3, "0")} / {TEMPLATED.length}</span>
      </div>
      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-gray">How it works</p>
        <ol className="mt-3 space-y-2.5 text-[15px] leading-snug sm:text-[16px]">
          <li className="flex gap-3"><span className="mono text-gray">01</span>Find the Connectors page in your Maintouch workspace.</li>
          <li className="flex gap-3">
            <span className="mono text-gray">02</span>
            <span>
              Pick{" "}
              <motion.span key={p.s} className="inline-block bg-orange px-1 font-semibold text-white"
                initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                {p.n}
              </motion.span>{" "}
              and follow the prompts to sign in.
            </span>
          </li>
          <li className="flex gap-3"><span className="mono text-gray">03</span>Your agents can use the connection right away.</li>
        </ol>
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[12px] text-gray">
        <span>{p.c}</span>
        <span className="mono"><span className="text-orange">{p.u}%</span> of its words are its own</span>
      </div>
    </div>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section ref={ref} className="relative overflow-hidden border-b border-line">
      <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="relative mx-auto grid max-w-[1280px] gap-10 px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14 lg:pb-24 lg:pt-20 [&>*]:min-w-0">
        <motion.div style={{ y: y1 }}>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
            className="mono text-[12.5px] text-gray">
            <span className="text-orange">■</span> {AUDIT.pages} connector pages, read the way an agent reads them
          </motion.p>
          <h1 className="kin mt-5 text-[clamp(2.9rem,7.2vw,6.4rem)]">
            <Line d={0.05}>{TEMPLATED.length} of your</Line>
            <Line d={0.15}>connector pages</Line>
            <Line d={0.25}>say the <span className="ser font-normal text-orange">same</span></Line>
            <Line d={0.35}>three steps.</Line>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, delay: 0.55, ease: easeOut }}
            className="mt-7 max-w-[560px] text-[17px] leading-relaxed text-ink2 sm:text-[18px]">
            Your PostHog page names its permissions, its access level and what it reads. {TEMPLATED.length} others only swap the tool's name.
            I built a small TypeScript tool that measures this across your sitemap, plus a Hono middleware that gives every page a markdown twin for agents.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: easeOut }}
            className="mt-8 flex flex-wrap gap-3">
            <a href="#xray" className="btn bg-orange text-white hover:bg-orange2">X-ray any page <Arrow className="h-4 w-4" /></a>
            <a href="#twins" className="btn border border-line bg-card text-ink hover:border-ink">See the twin layer</a>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: y2 }} initial={{ opacity: 0, y: 30, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.3, ease: easeOut }} className="relative self-center">
          <div className="pix absolute -inset-5 -z-0" aria-hidden />
          <div className="relative">
            <Template />
          </div>
          <p className="mono relative mt-3 text-[11.5px] text-gray">Live: cycling through the real pages that use this text, word for word.</p>
        </motion.div>
      </div>
    </section>
  );
}
