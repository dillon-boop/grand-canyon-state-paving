import { Button } from "@/components/ui/button";
import { QuoteForm } from "@/components/QuoteForm";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  HardHat,
  HomeIcon,
  Layers3,
  MapPin,
  Menu,
  Phone,
  Route,
  ShieldCheck,
  Trees,
  X,
} from "lucide-react";
import { useState } from "react";

const SURFACE_IMAGES = {
  openSky: "/manus-storage/driveway-open-sky-web_4673acbd.webp",
  goldenHour: "/manus-storage/driveway-golden-hour-web_93740230.webp",
  oakTrees: "/manus-storage/driveway-oak-trees-web_03b20815.webp",
};
const BRAND_LOGO = "/manus-storage/global-paving-texas-logo-web_364e2176.webp";

const PHONE_HREF = "tel:+18065811574";
const PHONE_DISPLAY = "(806) 581-1574";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-[#F4F4F1] pb-[68px] text-[#202428] md:pb-0">
      <header className="relative z-50">
        <nav className="sticky top-0 border-b border-white/8 bg-[#1F2428]/98 text-white shadow-xl backdrop-blur" aria-label="Primary navigation">
          <div className="container flex h-[78px] items-center justify-between gap-5 sm:h-[84px]">
            <a href="#top" className="flex shrink-0 items-center gap-2" aria-label="Global Paving Texas home">
              <img src={BRAND_LOGO} alt="" className="w-[158px] sm:w-[174px] xl:w-[190px]" />
              <div className="border-l border-white/25 pl-2 leading-tight">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#F6B900]">Texas</span>
                <span className="block text-[8px] font-bold uppercase tracking-[0.07em] text-white/65">Chip Seal</span>
              </div>
            </a>

            <div className="hidden items-center gap-8 xl:flex">
              <a href="#services" className="nav-link">Services</a>
              <a href="#work" className="nav-link">Gallery</a>
              <a href="#process" className="nav-link">Our Process</a>
              <a href="#service-area" className="nav-link">Service Area</a>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <a href={PHONE_HREF} className="flex h-11 items-center gap-2 border border-white/20 px-5 text-xs font-extrabold uppercase tracking-[0.08em] transition hover:border-[#F6B900] hover:text-[#F6B900]">
                <Phone className="size-4" aria-hidden="true" /> Call Now
              </a>
              <Button asChild className="button-lift h-11 rounded-none bg-[#F6B900] px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-[#171A1D] hover:bg-[#FFD02B]">
                <a href="#quote">Request a Quote</a>
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex size-11 items-center justify-center border border-white/20 text-white xl:hidden"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-white/10 bg-[#191D20] xl:hidden">
              <div className="container grid gap-px bg-white/10 py-px">
                {[
                  ["Services", "#services"],
                  ["Gallery", "#work"],
                  ["Our Process", "#process"],
                  ["Service Area", "#service-area"],
                ].map(([label, href]) => (
                  <a key={href} href={href} onClick={closeMenu} className="flex items-center justify-between bg-[#191D20] px-4 py-4 text-sm font-extrabold uppercase tracking-[0.08em] hover:bg-[#242A2E]">
                    {label}<ChevronRight className="size-4 text-[#F6B900]" />
                  </a>
                ))}
                <a href={PHONE_HREF} className="mt-3 flex h-12 items-center justify-center gap-2 bg-white font-extrabold uppercase tracking-[0.06em] text-[#171A1D]">
                  <Phone className="size-4" /> {PHONE_DISPLAY}
                </a>
                <a href="#quote" onClick={closeMenu} className="mb-4 flex h-12 items-center justify-center bg-[#F6B900] font-extrabold uppercase tracking-[0.06em] text-[#171A1D]">
                  Request a Quote
                </a>
              </div>
            </div>
          )}
        </nav>
      </header>

      <main id="top">
        <section className="hero-road relative isolate overflow-hidden" style={{ backgroundImage: `url(${SURFACE_IMAGES.goldenHour})` }}>
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(17,20,22,0.96)_0%,rgba(17,20,22,0.86)_43%,rgba(17,20,22,0.44)_100%)]" />
          <div className="absolute inset-0 -z-10 road-grain opacity-35" />
          <div className="container grid min-h-[760px] gap-12 py-16 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:gap-16 lg:py-20">
            <div className="max-w-3xl text-white">
              <div className="mb-6 inline-flex items-center gap-2 border-l-4 border-[#F6B900] bg-black/30 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white/85">
                <HardHat className="size-4 text-[#F6B900]" aria-hidden="true" /> Cliff Cooper · Owner
              </div>
              <p className="section-kicker text-[#F6B900]">Global Paving Texas · Amarillo to Austin</p>
              <h1 className="mt-4 max-w-4xl font-display text-[clamp(4.4rem,8vw,7.5rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.035em]">
                Chip seal.<br /><span className="text-[#F6B900]">Texas ready.</span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-white/78 sm:text-xl">
                Chip seal specialists for driveways, private roads, ranch access, parking areas, and larger prepared surfaces. Serving projects from Amarillo to Austin.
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
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#F6B900]" /> Amarillo to Austin</span>
              </div>
              <p className="mt-4 text-xs text-white/55">Imagery is illustrative.</p>
            </div>

            <div id="quote" className="scroll-mt-28 lg:justify-self-end">
              <QuoteForm />
            </div>
          </div>
        </section>

        <section className="relative border-t-[10px] border-[#F6B900] bg-white" aria-label="How Global Paving Texas works">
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
                Chip seal combines a prepared surface, asphalt binder, and aggregate into a practical, textured finish. Global Paving Texas can discuss whether it fits your base, traffic, access, and appearance goals.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <article className="service-card group min-h-[520px]" style={{ backgroundImage: `url(${SURFACE_IMAGES.openSky})` }}>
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

              <article className="service-card group min-h-[520px]" style={{ backgroundImage: `url(${SURFACE_IMAGES.oakTrees})` }}>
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
          <div className="container grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <div className="relative border-8 border-[#F6B900] border-r-0 border-t-0 p-5 pb-0 pl-0">
              <img src={SURFACE_IMAGES.oakTrees} alt="Illustrative textured driveway winding toward a home beneath oak trees" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="section-kicker text-[#F6B900]">Why property owners consider chipseal</p>
              <h2 className="mt-4 font-display text-6xl font-extrabold uppercase leading-[0.82] sm:text-7xl">Practical performance. Natural texture.</h2>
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
                <h2 className="mt-3 font-display text-6xl font-extrabold uppercase leading-[0.82] sm:text-7xl">Picture the possibilities.</h2>
              </div>
              <a href="#quote" className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.08em] text-[#F6B900] hover:text-white">
                Discuss your project <ArrowRight className="size-4" />
              </a>
            </div>

            <div className="mt-12 grid auto-rows-[15rem] gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[17rem]">
              <figure className="group relative overflow-hidden sm:row-span-2 lg:col-span-7">
                <img src={SURFACE_IMAGES.openSky} alt="Illustrative straight textured driveway leading to a Texas-style home" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]" loading="lazy" />
                <figcaption className="gallery-caption"><span>Open-sky driveway</span><small>Illustrative image</small></figcaption>
              </figure>
              <figure className="group relative overflow-hidden lg:col-span-5">
                <img src={SURFACE_IMAGES.goldenHour} alt="Illustrative curved textured driveway at sunset between ranch gates" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]" loading="lazy" />
                <figcaption className="gallery-caption"><span>Ranch approach</span><small>Illustrative image</small></figcaption>
              </figure>
              <figure className="group relative overflow-hidden lg:col-span-5">
                <img src={SURFACE_IMAGES.oakTrees} alt="Illustrative stone-textured driveway leading through oaks to a home" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]" loading="lazy" />
                <figcaption className="gallery-caption"><span>Oak-shaded driveway</span><small>Illustrative image</small></figcaption>
              </figure>
            </div>
            <p className="mt-5 text-sm leading-6 text-white/65">These images are illustrative examples of chip seal-style surfaces, not photographs of completed Global Paving Texas projects. The finish for your property depends on the site and materials selected.</p>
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
              <p className="section-kicker mt-8 text-[#F6B900]">Texas service area</p>
              <h2 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.86] sm:text-6xl">From Amarillo to Austin.</h2>
              <p className="mt-5 leading-7 text-white/65">Global Paving Texas serves chip seal projects across the Amarillo-to-Austin corridor. Share your location when requesting a quote so we can confirm availability for your site.</p>
              <div className="mt-7 flex flex-wrap items-center gap-2" aria-label="Service range from Amarillo to Austin">
                <span className="border border-white/20 px-3 py-2 text-xs font-extrabold uppercase tracking-[0.06em]">Amarillo</span>
                <ArrowRight className="size-4 text-[#F6B900]" aria-hidden="true" />
                <span className="border border-white/20 px-3 py-2 text-xs font-extrabold uppercase tracking-[0.06em]">Austin</span>
              </div>
              <p className="mt-5 border-t border-white/12 pt-5 text-xs leading-5 text-white/55">Call to confirm scheduling and project availability for your exact address.</p>
              <a href={PHONE_HREF} className="button-lift mt-8 flex h-14 items-center justify-center gap-2 bg-[#F6B900] px-7 text-sm font-extrabold uppercase tracking-[0.08em] text-[#171A1D] hover:bg-[#FFD02B]"><Phone className="size-5" /> {PHONE_DISPLAY}</a>
            </aside>
          </div>
        </section>
      </main>

      <footer className="road-grain bg-[#171B1E] pt-16 text-white">
        <div className="container grid gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <a href="#top" className="flex items-center gap-3">
              <img src={BRAND_LOGO} alt="" className="w-[240px] max-w-[70vw]" loading="lazy" />
              <span className="border-l border-white/25 pl-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#F6B900]">Texas</span>
            </a>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/55">Chip seal paving for driveways, roads, and larger surfaces, serving projects from Amarillo to Austin.</p>
            <p className="mt-5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-white/75"><HardHat className="size-4 text-[#F6B900]" /> Cliff Cooper · Owner</p>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6B900]">Explore</p>
            <div className="mt-5 grid gap-3 text-sm font-bold text-white/65">
              {[['Services', '#services'], ['Surface Gallery', '#work'], ['Our Process', '#process'], ['Service Area', '#service-area']].map(([label, href]) => <a key={href} href={href} className="footer-link"><ArrowRight className="size-3 text-[#F6B900]" />{label}</a>)}
            </div>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6B900]">Contact</p>
            <div className="mt-5 grid gap-3 text-sm font-bold text-white/65">
              <a href={PHONE_HREF} className="footer-link"><ArrowRight className="size-3 text-[#F6B900]" />{PHONE_DISPLAY}</a>
              <a href="#quote" className="footer-link"><ArrowRight className="size-3 text-[#F6B900]" />Request a Quote</a>
              <span className="footer-link"><MapPin className="size-3 text-[#F6B900]" />Amarillo to Austin, Texas</span>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container flex flex-col gap-3 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Global Paving Texas. All rights reserved.</p><p>Chip seal specialists · Cliff Cooper, owner</p></div>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 border-t-4 border-[#F6B900] bg-[#171B1E] p-2 shadow-[0_-10px_30px_rgba(0,0,0,0.22)] md:hidden">
        <a href={PHONE_HREF} className="flex h-12 items-center justify-center gap-2 bg-white font-extrabold uppercase tracking-[0.06em] text-[#171A1D]"><Phone className="size-4" /> Call Now</a>
        <a href="#quote" className="flex h-12 items-center justify-center bg-[#F6B900] font-extrabold uppercase tracking-[0.06em] text-[#171A1D]">Get a Quote</a>
      </div>
    </div>
  );
}
