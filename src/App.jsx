import { SmoothScroll } from "./motion.jsx";
import Hero from "./Hero.jsx";
import { Strip, Nav, Marquee, XRay, Fix, Twins, Sitemap, Role, Final } from "./Sections.jsx";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Strip />
      <Nav />
      <main id="top" className="pt-[96px]">
        <Hero />
        <Marquee />
        <XRay />
        <Fix />
        <Twins />
        <Sitemap />
        <Role />
        <Final />
      </main>
    </>
  );
}
