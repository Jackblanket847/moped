/*
 * MOPED Hero Section
 * Design: Full-bleed city skyline, dark overlay, large Cormorant Garamond headline
 * Light text on dark image background — white/cream text enforced
 */
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

export default function Hero() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = [headlineRef.current, subRef.current, ctaRef.current];
    const timers = els.map((el, i) =>
      setTimeout(() => {
        if (el) {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
        }
      }, 200 + i * 180)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const scrollToAbout = () => {
    const el = document.querySelector("#about");
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-hero-bg-89cdANSFHYs9EvfgE9VpCf.webp')`,
        }}
      />
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0D2018]/90 via-[#1B3A2D]/70 to-[#1B3A2D]/30" />
      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F5F2ED] to-transparent" />

      <div className="container relative z-10 pt-24 pb-16">
        <div className="max-w-3xl">
          {/* Label */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-px bg-[#C9A84C]" />
            <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
              Transitional Community Connection
            </span>
          </div>

          {/* Headline */}
          <h1
            ref={headlineRef}
            className="font-display text-white text-6xl md:text-7xl lg:text-8xl font-bold italic leading-[1.05] mb-6"
            style={{ opacity: 0, transform: "translateY(30px)", transition: "opacity 0.7s ease, transform 0.7s ease" }}
          >
            Growing
            <br />
            <span className="text-[#C9A84C]">Wisdom</span> Through
            <br />
            Community
          </h1>

          {/* Subheadline */}
          <p
            ref={subRef}
            className="font-body text-white/80 text-lg md:text-xl leading-relaxed max-w-xl mb-10"
            style={{ opacity: 0, transform: "translateY(24px)", transition: "opacity 0.7s ease, transform 0.7s ease" }}
          >
            Moped is a global holding platform that acquires and stewards transformative businesses
            across Technology, Real Estate, and Sustainable Industries — ministering service through
            Rental Pipeline Services and sharing knowledge of compliance, wisdom, and harmony among all.
          </p>

          {/* CTAs */}
          <div
            ref={ctaRef}
            className="flex flex-wrap gap-4"
            style={{ opacity: 0, transform: "translateY(20px)", transition: "opacity 0.7s ease, transform 0.7s ease" }}
          >
            <button
              onClick={() => {
                const el = document.querySelector("#portfolio");
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 80;
                  window.scrollTo({ top, behavior: "smooth" });
                }
              }}
              className="font-label text-sm tracking-[0.12em] uppercase bg-[#C9A84C] text-[#1B3A2D] px-8 py-4 font-semibold hover:bg-[#E2C87A] transition-colors duration-200"
            >
              Our Portfolio
            </button>
            <button
              onClick={() => {
                const el = document.querySelector("#moped-app");
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 80;
                  window.scrollTo({ top, behavior: "smooth" });
                }
              }}
              className="font-label text-sm tracking-[0.12em] uppercase border border-white/40 text-white px-8 py-4 font-semibold hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors duration-200"
            >
              MOPED.app
            </button>
          </div>

          {/* Stats Row */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg">
            {[
              { value: "3", label: "Core Industries" },
              { value: "TCC", label: "Rental Pipeline Services" },
              { value: "50cc+", label: "Vehicle Power Range" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-white text-3xl font-bold">{stat.value}</div>
                <div className="font-label text-white/50 text-xs tracking-wide uppercase mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={scrollToAbout}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50 hover:text-[#C9A84C] transition-colors duration-200 animate-bounce z-10"
        aria-label="Scroll down"
      >
        <ChevronDown size={28} />
      </button>
    </section>
  );
}
