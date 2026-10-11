import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight, MapPin, Menu, Phone, X } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export const BRAND_LOGO = "/manus-storage/grand-canyon-state-paving-logo-web_d06ba14c.webp";
export const PHONE_HREF = "tel:+19286600330";
export const PHONE_DISPLAY = "(928) 660-0330";

const navigation = [
  ["Services", "/#services"],
  ["Chip Seal", "/chipseal"],
  ["Gallery", "/#work"],
  ["Our Process", "/#process"],
  ["Service Area", "/#service-area"],
] as const;

export function SiteHeader() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="relative z-50">
      <nav className="sticky top-0 border-b border-white/8 bg-[#1F2428]/98 text-white shadow-xl backdrop-blur" aria-label="Primary navigation">
        <div className="container flex h-[78px] items-center justify-between gap-5 sm:h-[84px]">
          <a href="/" className="flex shrink-0 items-center" aria-label="Grand Canyon State Paving home">
            <img src={BRAND_LOGO} alt="Grand Canyon State Paving" width={1200} height={249} className="max-h-[68px] w-[220px] object-contain sm:max-h-[74px] sm:w-[270px] xl:w-[280px]" />
          </a>

          <div className="hidden items-center gap-5 xl:flex">
            {navigation.map(([label, href]) => (
              <a key={href} href={href} className="nav-link" aria-current={href === location ? "page" : undefined} style={href === location ? { color: "#F6B900" } : undefined}>{label}</a>
            ))}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <a href={PHONE_HREF} className="flex h-11 items-center gap-2 border border-white/20 px-5 text-xs font-extrabold uppercase tracking-[0.08em] transition hover:border-[#F6B900] hover:text-[#F6B900]">
              <Phone className="size-4" aria-hidden="true" /> Call Now
            </a>
            <Button asChild className="button-lift h-11 rounded-none bg-[#F6B900] px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-[#171A1D] hover:bg-[#FFD02B]">
              <a href="/#quote">Request a Quote</a>
            </Button>
          </div>

          <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} className="flex size-11 shrink-0 items-center justify-center border border-white/20 text-white xl:hidden" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation">
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-navigation" className="border-t border-white/10 bg-[#191D20] xl:hidden">
            <div className="container grid gap-px bg-white/10 py-px">
              {navigation.map(([label, href]) => (
                <a key={href} href={href} onClick={closeMenu} aria-current={href === location ? "page" : undefined} className="flex items-center justify-between bg-[#191D20] px-4 py-4 text-sm font-extrabold uppercase tracking-[0.08em] hover:bg-[#242A2E]">
                  {label}<ChevronRight className="size-4 text-[#F6B900]" />
                </a>
              ))}
              <a href={PHONE_HREF} className="mt-3 flex h-12 items-center justify-center gap-2 bg-white font-extrabold uppercase tracking-[0.06em] text-[#171A1D]">
                <Phone className="size-4" /> {PHONE_DISPLAY}
              </a>
              <a href="/#quote" onClick={closeMenu} className="mb-4 flex h-12 items-center justify-center bg-[#F6B900] font-extrabold uppercase tracking-[0.06em] text-[#171A1D]">Request a Quote</a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <>
      <footer className="road-grain bg-[#171B1E] pt-16 text-white">
        <div className="container grid gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <a href="/" className="flex w-fit items-center" aria-label="Grand Canyon State Paving home">
              <img src={BRAND_LOGO} alt="Grand Canyon State Paving" width={1200} height={249} className="w-[320px] max-w-full" loading="lazy" />
            </a>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/55">Chip seal paving for driveways, roads, and larger surfaces. Proudly serving residential and commercial projects across all of Arizona.</p>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6B900]">Explore</p>
            <div className="mt-5 grid gap-3 text-sm font-bold text-white/65">
              {navigation.map(([label, href]) => <a key={href} href={href} className="footer-link"><ArrowRight className="size-3 text-[#F6B900]" />{label}</a>)}
            </div>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6B900]">Contact</p>
            <div className="mt-5 grid gap-3 text-sm font-bold text-white/65">
              <a href={PHONE_HREF} className="footer-link"><ArrowRight className="size-3 text-[#F6B900]" />{PHONE_DISPLAY}</a>
              <a href="/#quote" className="footer-link"><ArrowRight className="size-3 text-[#F6B900]" />Request a Quote</a>
              <span className="footer-link"><MapPin className="size-3 text-[#F6B900]" />Serving all of Arizona</span>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container flex flex-col gap-3 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Grand Canyon State Paving. All rights reserved.</p><p>Chip seal specialists · Serving all of Arizona</p></div>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 border-t-4 border-[#F6B900] bg-[#171B1E] p-2 shadow-[0_-10px_30px_rgba(0,0,0,0.22)] md:hidden">
        <a href={PHONE_HREF} className="flex h-12 items-center justify-center gap-2 bg-white font-extrabold uppercase tracking-[0.06em] text-[#171A1D]"><Phone className="size-4" /> Call Now</a>
        <a href="/#quote" className="flex h-12 items-center justify-center bg-[#F6B900] font-extrabold uppercase tracking-[0.06em] text-[#171A1D]">Get a Quote</a>
      </div>
    </>
  );
}
