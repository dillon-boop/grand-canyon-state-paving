import { Button } from "@/components/ui/button";
import { QuoteForm } from "@/components/QuoteForm";
import { SiteHeader, SiteFooter, PHONE_HREF, PHONE_DISPLAY } from "@/components/SiteLayout";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HardHat,
  HomeIcon,
  Layers3,
  MapPin,
  Phone,
  Route,
  ShieldCheck,
  Trees,
} from "lucide-react";
import { useEffect } from "react";

const SURFACE_IMAGES = {
  drivewayA: "/manus-storage/arizona-driveway-a_1dc29b2c.webp",
  drivewayASmall: "/manus-storage/arizona-driveway-a-small_7fe46021.webp",
  drivewayB: "/manus-storage/arizona-driveway-b_1f144a36.webp",
  drivewayBSmall: "/manus-storage/arizona-driveway-b-small_61aab152.webp",
  drivewayC: "/manus-storage/arizona-driveway-c_fbb29e60.webp",
  drivewayCSmall: "/manus-storage/arizona-driveway-c-small_4a984350.webp",
  siteVisit: "/manus-storage/arizona-site-visit_331b7073.webp",
  siteVisitSmall: "/manus-storage/arizona-site-visit-small_a94dfc45.webp",
  comparison: "/manus-storage/chipseal-surface-comparison_45bddb13.webp",
  comparisonSmall: "/manus-storage/chipseal-surface-comparison-small_bea74f99.webp",
};

export default function Home() {
  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const alignQuote = () => {
      if (cancelled || window.location.hash !== "#quote") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!cancelled && window.location.hash === "#quote") {
            document.getElementById("quote")?.scrollIntoView({ block: "start", behavior: "instant" });
          }
        });
      });
    };

    // Cross-page hashes can arrive before React has mounted the form.
    alignQuote();
    document.fonts.ready.then(alignQuote);
    window.addEventListener("hashchange", alignQuote);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", alignQuote);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F4F1] pb-[68px] text-[#202428] md:pb-0">
      <SiteHeader />

      <main id="top">
        <section className="hero-road relative isolate overflow-hidden">
          <img src={SURFACE_IMAGES.drivewayC} srcSet={`${SURFACE_IMAGES.drivewayCSmall} 640w, ${SURFACE_IMAGES.drivewayC} 1122w`} sizes="100vw" width={1122} height={1402} alt="" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_62%]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(17,20,22,0.96)_0%,rgba(17,20,22,0.86)_43%,rgba(17,20,22,0.44)_100%)]" />
          <div className="absolute inset-0 -z-10 road-grain opacity-35" />
          <div className="container grid min-h-[760px] gap-12 py-16 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:gap-16 lg:py-20">
            <div className="max-w-3xl text-white">
              <div className="mb-6 inline-flex items-center gap-2 border-l-4 border-[#F6B900] bg-black/30 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white/85">
                <HardHat className="size-4 shrink-0 text-[#F6B900]" aria-hidden="true" /> Serving all of Arizona
              </div>
              <p className="section-kicker text-[#F6B900]">Grand Canyon State Paving</p>
              <h1 className="mt-4 max-w-4xl font-display text-[clamp(4.4rem,8vw,7.5rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.035em]">
                Chip seal.<br /><span className="text-[#F6B900]">Arizona ready.</span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-white/78 sm:text-xl">
                Chip seal specialists for driveways, private roads, ranch access, parking areas, and larger prepared surfaces. Serving residential and commercial projects throughout Arizona.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild className="button-lift h-14 rounded-none bg-[#F6B900] px-8 text-sm font-extrabold uppercase tracking-[0.08em] text-[#171A1D] hover:bg-[#FFD02B]">
                  <a href="#quote">Request a Quote <ArrowRight className="size-4" /></a>
                </Button>
                <Button asChild variant="outline" className="button-lift h-14 rounded-none border-white/45 bg-black/20 px-8 text-sm font-extrabold uppercase tracking-[0.08em] text-white hover:bg-white hover:text-[#171A1D]">
                  <a href={PHONE_HREF}><Phone className="size-4" /> {PHONE_DISPLAY}</a>
                </Button>
              </div>
              <div className="mt-9 grid max-w-2xl gap-3 border-t border-white/20 pt-6 text-xs font-bold uppercase tracking-[0.07em] text-white/72 sm:grid-cols-3">
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#F6B900]" /> Driveways</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#F6B900]" /> Roads &amp; access</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#F6B900]" /> All of Arizona</span>
              </div>
            </div>

            <div id="quote" className="scroll-mt-0 md:scroll-mt-28 lg:justify-self-end">
              <QuoteForm />
            </div>
          </div>
        </section>

        <section className="relative border-t-[10px] border-[#F6B900] bg-white" aria-label="How Grand Canyon State Paving works">
          <div className="container grid divide-y divide-[#D9DCDE] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {[
              ["01", "We provide a quote", "Tell us about the location, current surface, size, traffic, and the finish you have in mind."],
              ["02", "We prepare the work", "The base, access, drainage, and needed preparation are considered before installation begins."],
              ["03", "You enjoy the result", "Binder and aggregate are placed, rolled, and completed with practical aftercare guidance."],
            ].map(([number, title, copy]) => (
              <div key={number} className="group relative px-0 py-9 sm:px-8 lg:px-10">
                <span className="font-display text-5xl font-extrabold text-[#F6B900]">{number}</span>
                <h2 className="mt-3 font-display text-3xl font-extrabold uppercase leading-none">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-[#62686B]">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="services" className="scroll-mt-24 bg-[#F4F4F1] py-20 sm:py-28">
          <div className="container">
            <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="section-kicker text-[#A87900]">What we do best</p>
                <h2 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.82] tracking-tight sm:text-7xl">Chipseal built for the way you use your property.</h2>
              </div>
              <p className="max-w-2xl text-lg leading-8 text-[#5E6467] lg:justify-self-end">
                Chip seal combines a prepared surface, asphalt binder, and aggregate into a practical, textured finish. Grand Canyon State Paving can discuss whether it fits your base, traffic, access, and appearance goals.
                <a href="/chipseal" className="mt-4 flex w-fit items-center gap-2 text-sm font-extrabold uppercase tracking-[0.08em] text-[#9D7300] hover:text-[#202428]">Watch chip seal explained <ArrowRight className="size-4" /></a>
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <article className="service-card group min-h-[520px]">
                <img src={SURFACE_IMAGES.drivewayA} srcSet={`${SURFACE_IMAGES.drivewayASmall} 640w, ${SURFACE_IMAGES.drivewayA} 1122w`} sizes="(min-width: 1024px) 50vw, 100vw" width={1122} height={1402} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[center_58%]" />
                <div className="relative z-10 flex h-full flex-col justify-end p-7 text-white sm:p-10">
                  <span className="flex size-14 items-center justify-center bg-[#F6B900] text-[#171A1D]"><HomeIcon className="size-6" /></span>
                  <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6B900]">Residential</p>
                  <h3 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none">Driveways &amp; private lanes</h3>
                  <p className="mt-4 max-w-xl leading-7 text-white/72">A distinctive aggregate-textured option for driveways, long lanes, rural properties, private roads, and prepared farm access.</p>
                  <div className="mt-6 flex flex-wrap gap-2 text-xs font-extrabold uppercase tracking-[0.07em]">
                    {['Driveways', 'Private roads', 'Farm lanes', 'Rural access'].map((item) => <span key={item} className="border border-white/25 bg-black/25 px-3 py-2">{item}</span>)}
                  </div>
                  <a href="#quote" className="mt-8 inline-flex w-fit items-center gap-2 border-b-2 border-[#F6B900] pb-1 text-sm font-extrabold uppercase tracking-[0.08em]">Discuss your property <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></a>
                </div>
              </article>

              <article className="service-card group min-h-[520px]">
                <img src={SURFACE_IMAGES.siteVisit} srcSet={`${SURFACE_IMAGES.siteVisitSmall} 640w, ${SURFACE_IMAGES.siteVisit} 1122w`} sizes="(min-width: 1024px) 50vw, 100vw" width={1122} height={1402} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[center_35%]" />
                <div className="relative z-10 flex h-full flex-col justify-end p-7 text-white sm:p-10">
                  <span className="flex size-14 items-center justify-center bg-[#F6B900] text-[#171A1D]"><Building2 className="size-6" /></span>
                  <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6B900]">Larger projects</p>
                  <h3 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none">Roads &amp; larger surfaces</h3>
                  <p className="mt-4 max-w-xl leading-7 text-white/72">A practical surface option for private roads, ranch access, shared lanes, business access, and parking areas with a suitable prepared base.</p>
                  <div className="mt-6 flex flex-wrap gap-2 text-xs font-extrabold uppercase tracking-[0.07em]">
                    {['Private roads', 'Ranch access', 'Parking areas', 'Large surfaces'].map((item) => <span key={item} className="border border-white/25 bg-black/25 px-3 py-2">{item}</span>)}
                  </div>
                  <a href="#quote" className="mt-8 inline-flex w-fit items-center gap-2 border-b-2 border-[#F6B900] pb-1 text-sm font-extrabold uppercase tracking-[0.08em]">Plan your project <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></a>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="slant-top relative bg-[#202529] pb-24 pt-32 text-white sm:pb-28 sm:pt-36">
          <div className="container grid grid-cols-1 gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <div className="relative border-8 border-[#F6B900] border-r-0 border-t-0 p-5 pb-0 pl-0">
              <img src={SURFACE_IMAGES.comparison} srcSet={`${SURFACE_IMAGES.comparisonSmall} 640w, ${SURFACE_IMAGES.comparison} 1122w`} sizes="(min-width: 1024px) 46vw, 100vw" width={1122} height={1402} alt="Comparison graphic of a dark asphalt surface and a lighter stone-aggregate surface in the Arizona sun" className="h-auto w-full" loading="lazy" />
            </div>
            <div>
              <p className="section-kicker text-[#F6B900]">Why property owners consider chipseal</p>
              <h2 className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.82] min-[360px]:text-6xl sm:text-7xl">Practical performance. Natural texture.</h2>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-white/66">Every property is different. When the base, drainage, access, and intended use align, chipseal can provide an attractive textured surface with strong rural character.</p>
              <div className="mt-9 grid gap-px bg-white/12 sm:grid-cols-2">
                {[
                  [Layers3, "Textured surface", "Visible aggregate creates a distinctive, natural-looking finish."],
                  [Trees, "Property-friendly", "Well suited to rural lanes, wooded drives, farms, and large access areas."],
                  [Route, "Broad project fit", "Useful across driveways, private roads, shared access, and business lanes."],
                  [ShieldCheck, "Site-first guidance", "A quote starts with understanding the current surface and intended traffic."],
                ].map(([Icon, title, copy]) => {
                  const FeatureIcon = Icon as typeof Layers3;
                  return (
                    <div key={title as string} className="bg-[#202529] p-6">
                      <FeatureIcon className="size-7 text-[#F6B900]" />
                      <h3 className="mt-4 font-display text-2xl font-extrabold uppercase">{title as string}</h3>
                      <p className="mt-2 text-sm leading-6 text-white/58">{copy as string}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="scroll-mt-24 bg-[#15191C] py-20 text-white sm:py-28">
          <div className="container">
            <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-kicker text-[#F6B900]">Surface inspiration</p>
                <h2 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.82] min-[360px]:text-6xl sm:text-7xl">Picture the possibilities.</h2>
              </div>
              <a href="#quote" className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.08em] text-[#F6B900] hover:text-white">
                Discuss your project <ArrowRight className="size-4" />
              </a>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { image: SURFACE_IMAGES.drivewayA, small: SURFACE_IMAGES.drivewayASmall, title: "Desert driveway", alt: "Textured driveway beside a desert home with red-rock views" },
                { image: SURFACE_IMAGES.drivewayB, small: SURFACE_IMAGES.drivewayBSmall, title: "Stone-textured finish", alt: "Aggregate-textured driveway curving through landscaped desert surroundings" },
                { image: SURFACE_IMAGES.drivewayC, small: SURFACE_IMAGES.drivewayCSmall, title: "Arizona approach", alt: "Chipseal-style driveway leading toward an Arizona home" },
              ].map(({ image, small, title, alt }) => (
                <figure key={image} className="group overflow-hidden border-b-[5px] border-[#F6B900] bg-[#202529]">
                  <div className="overflow-hidden">
                    <img src={image} srcSet={`${small} 640w, ${image} 1122w`} sizes="(min-width: 640px) 33vw, 100vw" width={1122} height={1402} alt={alt} className="aspect-[561/701] h-auto w-full object-contain transition duration-300 group-hover:scale-[1.025]" loading="lazy" />
                  </div>
                  <figcaption className="px-5 py-5">
                    <span className="block font-display text-3xl font-extrabold uppercase leading-none">{title}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#F6B900] py-12 text-[#171A1D]">
          <div className="container flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em]">Have a surface in mind?</p>
              <h2 className="mt-2 font-display text-5xl font-extrabold uppercase leading-none sm:text-6xl">Let’s talk about your project.</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={PHONE_HREF} className="button-lift flex h-14 items-center justify-center gap-2 bg-[#171A1D] px-8 text-sm font-extrabold uppercase tracking-[0.08em] text-white hover:bg-[#30363A]"><Phone className="size-4" /> Call {PHONE_DISPLAY}</a>
              <a href="#quote" className="button-lift flex h-14 items-center justify-center gap-2 border-2 border-[#171A1D] px-8 text-sm font-extrabold uppercase tracking-[0.08em] hover:bg-white">Request a Quote <ArrowRight className="size-4" /></a>
            </div>
          </div>
        </section>

        <section id="process" className="scroll-mt-24 bg-white py-20 sm:py-28">
          <div className="container grid gap-14 lg:grid-cols-[1.08fr_0.92fr]">
            <div>
              <p className="section-kicker text-[#9D7300]">A straightforward process</p>
              <h2 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.82] sm:text-7xl">From first look to final roll.</h2>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#606669]">Good chipseal starts before the binder goes down. We begin with the site, the base, and how the finished surface needs to perform.</p>
              <ol className="mt-10 grid gap-px bg-[#D9DCDE] sm:grid-cols-2">
                {[
                  ["01", "Site conversation", "We discuss location, current surface, approximate size, traffic, access, and finish."],
                  ["02", "Surface preparation", "The site and base are evaluated so necessary preparation can be addressed."],
                  ["03", "Binder & aggregate", "Asphalt binder is applied, followed by a measured layer of aggregate."],
                  ["04", "Rolling & completion", "The aggregate is rolled into place and practical aftercare guidance follows."],
                ].map(([number, title, copy]) => (
                  <li key={number} className="bg-[#F4F4F1] p-7">
                    <span className="font-display text-5xl font-extrabold text-[#F6B900]">{number}</span>
                    <h3 className="mt-3 font-display text-2xl font-extrabold uppercase">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-[#666C6F]">{copy}</p>
                  </li>
                ))}
              </ol>
            </div>

            <aside id="service-area" className="scroll-mt-24 bg-[#202529] p-7 text-white sm:p-10">
              <MapPin className="size-10 text-[#F6B900]" />
              <p className="section-kicker mt-8 text-[#F6B900]">Statewide Arizona service</p>
              <h2 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.86] sm:text-6xl">Serving all of Arizona.</h2>
              <p className="mt-5 leading-7 text-white/65">Grand Canyon State Paving serves chip seal projects throughout Arizona. From driveways and ranch access to private roads and parking areas, tell us where your project is located and what you have in mind.</p>
              <div className="mt-7 flex flex-wrap items-center gap-2" aria-label="Statewide service across Arizona">
                <span className="border border-white/20 px-3 py-2 text-xs font-extrabold uppercase tracking-[0.06em]">Residential</span>
                <span className="border border-white/20 px-3 py-2 text-xs font-extrabold uppercase tracking-[0.06em]">Commercial</span>
                <span className="border border-white/20 px-3 py-2 text-xs font-extrabold uppercase tracking-[0.06em]">Statewide</span>
              </div>
              <p className="mt-5 border-t border-white/12 pt-5 text-xs leading-5 text-white/55">Call to confirm scheduling and project availability for your exact address.</p>
              <a href={PHONE_HREF} className="button-lift mt-8 flex h-14 items-center justify-center gap-2 bg-[#F6B900] px-7 text-sm font-extrabold uppercase tracking-[0.08em] text-[#171A1D] hover:bg-[#FFD02B]"><Phone className="size-5" /> {PHONE_DISPLAY}</a>
            </aside>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
