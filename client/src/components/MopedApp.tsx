/*
 * MOPED.app Section
 * Design: Dark forest green background, two product cards (Lightweight & X-Pro)
 * Gold accents, editorial typography, spec tables
 */
import { useEffect, useRef } from "react";
import { Zap, Gauge, Wind } from "lucide-react";

const vehicles = [
  {
    tier: "Lightweight",
    tagline: "A light weight off your shoulders",
    description:
      "Designed for urban mobility and community access, the MOPED.app lightweight series features 2 or 3-wheel low-power motorized vehicles with engines typically sized at 50cc (est.) or an equivalent electric motor. Built for ease, affordability, and everyday freedom.",
    specs: [
      { label: "Engine", value: "50cc (est.) or Electric Motor" },
      { label: "Wheels", value: "2 or 3 Wheels" },
      { label: "Avg. Speed", value: "30 – 40 mph" },
      { label: "Design", value: "Urban / Community" },
    ],
    icon: Wind,
    accent: "#C9A84C",
  },
  {
    tier: "X-Pro",
    tagline: "Middle-weight. Highway ready.",
    description:
      "The X-Pro series is engineered for those who need more range and road confidence. Highway-designed with engines typically sized 125cc to 150cc, the X-Pro delivers the performance to keep pace on open roads while remaining accessible and practical.",
    specs: [
      { label: "Engine", value: "125cc – 150cc" },
      { label: "Wheels", value: "2 Wheels" },
      { label: "Max. Speed", value: "55 – 65 mph" },
      { label: "Design", value: "Highway / Mid-Range" },
    ],
    icon: Gauge,
    accent: "#E2C87A",
  },
];

export default function MopedApp() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll(".fade-up").forEach((el) => {
              el.classList.add("visible");
            });
          }
        });
      },
      { threshold: 0.12 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="moped-app" ref={sectionRef} className="relative py-28 overflow-hidden">
      {/* Trail Walk Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-mopedapp-bg-iEm4jacS576FEt7KoDtBvK.webp')` }}
      />
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-[#0D2018]/88" />
      <div className="container relative z-10">
        {/* Section Label */}
        <div className="flex items-center gap-3 mb-6 fade-up">
          <div className="w-8 h-px bg-[#C9A84C]" />
          <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
            MOPED.app
          </span>
        </div>

        {/* Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end mb-20">
          <div>
            <h2 className="font-display text-white text-5xl md:text-6xl font-bold italic leading-tight fade-up stagger-1">
              A Light Weight
              <br />
              <span className="text-[#C9A84C]">Off Your Shoulders</span>
            </h2>
          </div>
          <div className="fade-up stagger-2">
            <p className="font-body text-white/60 text-lg leading-relaxed">
              MOPED.app is Moped's mobility platform — delivering accessible, low-power motorized
              vehicles for communities that need practical, affordable transportation. From the
              lightweight urban commuter to the highway-ready X-Pro, every vehicle is built with
              purpose and freedom in mind.
            </p>
          </div>
        </div>

        {/* Vehicle Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {vehicles.map((v, i) => {
            const Icon = v.icon;
            return (
              <div
                key={v.tier}
                className={`fade-up stagger-${i + 2} border border-[#C9A84C]/20 p-10 relative group hover:border-[#C9A84C]/60 transition-colors duration-300`}
              >
                {/* Gold corner accent */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#C9A84C]" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#C9A84C]" />

                {/* Icon + Tier */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 border border-[#C9A84C]/40 flex items-center justify-center group-hover:border-[#C9A84C] transition-colors duration-300">
                    <Icon size={22} className="text-[#C9A84C]" />
                  </div>
                  <div>
                    <div className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase mb-1">
                      MOPED.app
                    </div>
                    <h3 className="font-display text-white text-3xl font-bold">{v.tier}</h3>
                  </div>
                </div>

                {/* Tagline */}
                <p className="font-display text-[#C9A84C] text-xl italic mb-4">"{v.tagline}"</p>

                {/* Description */}
                <p className="font-body text-white/60 text-base leading-relaxed mb-8">
                  {v.description}
                </p>

                {/* Spec Table */}
                <div className="border-t border-[#C9A84C]/20 pt-6 space-y-3">
                  {v.specs.map((spec) => (
                    <div key={spec.label} className="flex items-center justify-between">
                      <span className="font-label text-white/40 text-xs tracking-[0.15em] uppercase">
                        {spec.label}
                      </span>
                      <span className="font-body text-white text-sm font-medium">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center fade-up stagger-4">
          <div className="gold-rule mb-8 max-w-xs mx-auto" />
          <p className="font-body text-white/50 text-base leading-relaxed max-w-xl mx-auto mb-8">
            Whether you need a lightweight daily commuter or a highway-capable mid-range ride,
            MOPED.app has a vehicle designed for your journey.
          </p>
          <a
            href="https://moped.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-label text-sm tracking-[0.12em] uppercase bg-[#C9A84C] text-[#1B3A2D] px-10 py-4 font-semibold hover:bg-[#E2C87A] transition-colors duration-200"
          >
            Visit MOPED.app
          </a>
        </div>
      </div>
    </section>
  );
}
