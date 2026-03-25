/*
 * MOPED About Section
 * Design: Two-column editorial layout — large pull quote left, boardroom image right
 * Warm cream background, forest green text, gold rule accents
 */
import { useEffect, useRef } from "react";

const values = [
  {
    title: "Long-Term Vision",
    description: "We invest with a generational horizon, prioritizing sustainable value creation over short-term returns.",
  },
  {
    title: "Operational Excellence",
    description: "Our team works alongside portfolio companies to build resilient operations and world-class leadership.",
  },
  {
    title: "Responsible Growth",
    description: "We hold ourselves to the highest standards of governance, ethics, and environmental stewardship.",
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
              <span className="text-[#C9A84C]">Enduring Value</span>
            </h2>
            <div className="gold-rule-left mb-8 fade-up stagger-2" />
            <p className="font-body text-[#3D3530] text-lg leading-relaxed mb-6 fade-up stagger-2">
              Founded with a conviction that great businesses deserve patient, principled capital,
              Moped has grown into a diversified holding platform with a presence across four continents.
              We partner with founders and management teams who share our belief that excellence
              and integrity are not trade-offs — they are prerequisites.
            </p>
            <p className="font-body text-[#3D3530] text-lg leading-relaxed fade-up stagger-3">
              Our approach is fundamentally different from traditional private equity. We do not
              operate on fund cycles or exit timelines. When we acquire a business, we intend to
              own it for decades — investing continuously in its people, technology, and culture.
            </p>
          </div>

          {/* Right: Image */}
          <div className="relative fade-up stagger-2">
            <div className="relative overflow-hidden">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/moped-about-oWXPePMecvqy3WTGJDe4bD.webp"
                alt="Moped boardroom"
                className="w-full object-cover aspect-[4/3]"
              />
              {/* Gold corner accent */}
              <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[#C9A84C]" />
              <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-[#C9A84C]" />
            </div>
            {/* Pull quote card */}
            <div className="absolute -bottom-8 -left-6 bg-[#1B3A2D] p-6 max-w-xs shadow-xl hidden lg:block">
              <p className="font-display text-white text-xl italic leading-snug mb-3">
                "We build businesses that outlast us."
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
