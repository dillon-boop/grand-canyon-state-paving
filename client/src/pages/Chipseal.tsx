import { SiteFooter, SiteHeader, PHONE_DISPLAY, PHONE_HREF } from "@/components/SiteLayout";
import { ArrowRight, Layers3, Phone, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const EXPLAINER_VIDEO = "/manus-storage/chipseal-explainer_3dd1263c.mp4";
const VIDEO_POSTER = "/manus-storage/chipseal-poster-final_32c2f411.webp";

export default function Chipseal() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;
    document.title = "Chip Seal Explained | Grand Canyon State Paving";
    if (description) description.content = "Watch our chipseal explainer and learn how asphalt binder and stone aggregate create a textured paving surface. Grand Canyon State Paving serves all of Arizona. Call (928) 660-0330.";
    return () => {
      document.title = previousTitle;
      if (description && previousDescription) description.content = previousDescription;
    };
  }, []);

  async function playVideo() {
    try {
      await videoRef.current?.play();
    } catch {
      // Native controls and the direct video link remain available.
      videoRef.current?.focus();
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F4F1] pb-[68px] text-[#202428] md:pb-0">
      <SiteHeader />
      <main id="top">
        <section className="road-grain border-b-[8px] border-[#F6B900] bg-[#1F2428] py-8 text-white sm:py-10" aria-labelledby="chipseal-heading">
          <div className="container">
            <h1 id="chipseal-heading" className="text-center font-display text-3xl font-extrabold uppercase leading-none tracking-tight sm:text-4xl">Chip seal, <span className="text-[#F6B900]">explained.</span></h1>
            <figure className="mx-auto mt-6 w-full max-w-[420px]" aria-label="Chip seal explainer video">
              <div className="relative overflow-hidden border-t-[5px] border-[#F6B900] bg-black shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
                <video ref={videoRef} controls playsInline preload="metadata" poster={VIDEO_POSTER} width={1080} height={1350} aria-label="Chip seal explained by Grand Canyon State Paving" aria-describedby="video-description" className="block aspect-[4/5] w-full object-contain" onPlay={() => setStarted(true)} onError={() => setVideoError(true)}>
                  <source src={EXPLAINER_VIDEO} type="video/mp4" onError={() => setVideoError(true)} />
                  Your browser does not support embedded video. <a href={EXPLAINER_VIDEO}>Open the chipseal explainer video.</a>
                </video>
                {!started && !videoError && (
                  <button type="button" onClick={playVideo} aria-label="Play chip seal explainer" className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white/80 bg-[#F6B900] text-[#171A1D] shadow-xl transition hover:bg-[#FFD02B]">
                    <Play className="ml-1 size-8 fill-current" aria-hidden="true" />
                  </button>
                )}
              </div>
              <figcaption id="video-description" className="sr-only">A 47-second introduction to chip seal by Grand Canyon State Paving, with sound and on-screen captions. Use the video controls to pause, seek, adjust volume, or go fullscreen.</figcaption>
              {videoError && <p role="alert" className="mt-3 text-center text-sm leading-6 text-[#FFD02B]">The player couldn’t load. <a href={EXPLAINER_VIDEO} className="font-bold underline">Open the video directly</a> or call <a href={PHONE_HREF} className="font-bold underline">{PHONE_DISPLAY}</a>.</p>}
            </figure>
          </div>
        </section>

        <section className="bg-[#F4F4F1] py-16 sm:py-24" aria-labelledby="chipseal-basics">
          <div className="container">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="section-kicker text-[#9D7300]">The basics, in plain English</p>
                <h2 id="chipseal-basics" className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.86] sm:text-6xl">A simple idea.<br />A site-first approach.</h2>
              </div>
              <p className="max-w-2xl text-lg leading-8 text-[#5E6467]">Chip seal pairs an asphalt binder with a layer of stone aggregate. The stone is rolled into place to create a textured surface. The right base, drainage, and traffic conditions matter just as much as the finish.</p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-px border border-[#D9DCDE] bg-[#D9DCDE] md:grid-cols-3">
              {[
                ["01", "Start with the base", "A suitable, properly prepared surface is the foundation. Existing pavement or a gravel base needs to be evaluated before work begins."],
                ["02", "Apply binder & stone", "Asphalt binder is placed on the prepared surface, then covered with stone aggregate to create the chip seal layer."],
                ["03", "Roll & finish", "The aggregate is rolled into the binder. Your project’s materials and site conditions guide the final surface and aftercare."],
              ].map(([number, title, copy]) => <article key={number} className="bg-white p-7 sm:p-9"><span className="font-display text-5xl font-extrabold text-[#A87900]">{number}</span><h3 className="mt-4 font-display text-3xl font-extrabold uppercase leading-none">{title}</h3><p className="mt-4 text-sm leading-7 text-[#62686B]">{copy}</p></article>)}
            </div>
            <p className="mt-6 max-w-4xl text-xs leading-6 text-[#777D80]">The video is a general introduction. Suitability, pricing, service life, and performance vary with the base, materials, drainage, traffic, and maintenance. We’ll discuss your specific site rather than promise a one-size-fits-all result.</p>
          </div>
        </section>

        <section className="bg-[#F6B900] py-14 text-[#171A1D]">
          <div className="container grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <Layers3 className="size-8" aria-hidden="true" />
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.16em]">Serving all of Arizona</p>
              <h2 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.88] sm:text-6xl">Let’s talk about your surface.</h2>
              <p className="mt-4 max-w-xl leading-7 text-[#171A1D]/75">Driveways, private roads, ranch access, and parking areas. Tell us what you have in mind and we’ll discuss whether chip seal fits.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:justify-self-end">
              <a href="/#quote" className="button-lift flex min-h-14 items-center justify-center gap-3 bg-[#171A1D] px-7 py-4 text-sm font-extrabold uppercase tracking-[0.08em] text-white hover:bg-[#30363A]">Request a Quote <ArrowRight className="size-4" /></a>
              <a href={PHONE_HREF} className="button-lift flex min-h-14 items-center justify-center gap-2 border-2 border-[#171A1D] px-7 py-4 text-sm font-extrabold uppercase tracking-[0.08em] hover:bg-white"><Phone className="size-4" /> {PHONE_DISPLAY}</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
