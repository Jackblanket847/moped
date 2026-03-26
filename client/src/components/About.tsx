/*
 * MOPED About Section
 * Design: Two-column editorial layout — large pull quote left, boardroom image right
 * Warm cream background, forest green text, gold rule accents
 */
import { useEffect, useRef } from "react";

const values = [
  {
    title: "Compliance & Knowledge",
    description:
      "We grow through understanding — sharing knowledge of compliance, creating wisdom inside harmony, and building fair stewardship that lifts every community we serve.",
  },
  {
    title: "Rental Pipeline Services",
    description:
      "Our Transitional Community Connection (TCC) service line delivers accessible rental pipeline solutions — bridging gaps and bearing tiding shares gladding amongst those in need.",
  },
  {
    title: "Transformative Industries",
    description:
      "From Technology to Real Estate to Sustainable Industries, we steward businesses built to endure — investing in people, culture, and purpose across every sector we enter.",
  },
];

export default function About() {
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
      { threshold: 0.15 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="bg-[#F5F2ED] py-28 overflow-hidden">
      <div className="container">
        {/* Section Label */}
        <div className="flex items-center gap-3 mb-16 fade-up">
          <div className="w-8 h-px bg-[#C9A84C]" />
          <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
            About Moped
          </span>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start mb-24">
          {/* Left: Text */}
          <div>
            <h2 className="font-display text-[#1B3A2D] text-5xl md:text-6xl font-bold italic leading-tight mb-8 fade-up stagger-1">
              A Platform Built for
              <br />
              <span className="text-[#C9A84C]">Community & Growth</span>
            </h2>
            <div className="gold-rule-left mb-8 fade-up stagger-2" />
            <p className="font-body text-[#3D3530] text-lg leading-relaxed mb-6 fade-up stagger-2">
              Moped is a global holding platform ministering service through its
              <strong> Transitional Community Connection (TCC)</strong> — a Rental Pipeline Services
              line designed to bridge gaps and create access. We grow knowledge of compliance,
              creating wisdom shared inside harmony, as fair stewards bearing tiding shares
              gladding amongst those that are poor in resource but rich in potential.
            </p>
            <p className="font-body text-[#3D3530] text-lg leading-relaxed fade-up stagger-3">
              Our approach is rooted in purpose over profit cycles. When we acquire or partner with
              a business, we invest continuously in its people, technology, and culture — building
              transformative enterprises across <strong>Technology</strong>,{" "}
              <strong>Real Estate</strong>, and <strong>Sustainable Industries</strong> that outlast
              any single generation.
            </p>
          </div>

          {/* Right: Image */}
          <div className="relative fade-up stagger-2">
            <div className="relative overflow-hidden">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-about-bg-6FUNatJ77pAbpUBxaAd5T9.webp"
                alt="Aerial view of the Selma to Montgomery trail walk — TCC community journey"
                className="w-full object-cover aspect-[4/3]"
              />
              {/* Gold corner accent */}
              <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[#C9A84C]" />
              <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-[#C9A84C]" />
            </div>
            {/* Pull quote card */}
            <div className="absolute -bottom-8 -left-6 bg-[#1B3A2D] p-6 max-w-xs shadow-xl hidden lg:block">
              <p className="font-display text-white text-xl italic leading-snug mb-3">
                "Creating wisdom shared inside harmony."
              </p>
              <div className="w-8 h-px bg-[#C9A84C]" />
            </div>
          </div>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-[#C9A84C]/30 pt-16 mt-8">
          {values.map((value, i) => (
            <div
              key={value.title}
              className={`fade-up stagger-${i + 2} p-8 ${i < 2 ? "md:border-r border-[#C9A84C]/30" : ""}`}
            >
              <div className="w-6 h-px bg-[#C9A84C] mb-5" />
              <h3 className="font-display text-[#1B3A2D] text-2xl font-semibold mb-3">{value.title}</h3>
              <p className="font-body text-[#8B8178] text-base leading-relaxed">{value.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
