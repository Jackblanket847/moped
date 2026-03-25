/*
 * MOPED Portfolio Section — DB-wired version
 * Fetches portfolio companies from the database via tRPC
 */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const sectors = ["All", "Technology", "Real Estate", "Energy", "Healthcare", "Consumer"];

export default function Portfolio() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeFilter, setActiveFilter] = useState("All");

  const { data: companies = [], isLoading } = trpc.portfolio.list.useQuery({ sector: activeFilter });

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
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="portfolio" ref={sectionRef} className="bg-[#1B3A2D] py-28 overflow-hidden">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-6 fade-up">
              <div className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
                Our Portfolio
              </span>
            </div>
            <h2 className="font-display text-white text-5xl md:text-6xl font-bold italic leading-tight fade-up stagger-1">
              Companies We
              <br />
              <span className="text-[#C9A84C]">Believe In</span>
            </h2>
          </div>
          <p className="font-body text-white/60 text-base leading-relaxed max-w-sm fade-up stagger-2">
            A curated portfolio of businesses built for the long term, spanning sectors that define the modern economy.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-12 fade-up stagger-2">
          {sectors.map((sector) => (
            <button
              key={sector}
              onClick={() => setActiveFilter(sector)}
              className={`font-label text-xs tracking-[0.1em] uppercase px-4 py-2 transition-all duration-200 ${
                activeFilter === sector
                  ? "bg-[#C9A84C] text-[#1B3A2D] font-semibold"
                  : "border border-white/20 text-white/60 hover:border-[#C9A84C]/60 hover:text-white/90"
              }`}
            >
              {sector}
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={32} className="animate-spin text-[#C9A84C]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10">
            {companies.map((company, i) => (
              <div
                key={company.id}
                className={`fade-up stagger-${Math.min(i + 1, 5)} group bg-[#1B3A2D] p-8 hover:bg-[#2A5C45] transition-colors duration-300 cursor-pointer relative`}
                onClick={() => toast.info(`${company.name} — detailed view coming soon.`)}
              >
                {/* Sector tag */}
                <div className="flex items-center justify-between mb-6">
                  <span className="font-label text-[#C9A84C] text-xs tracking-[0.15em] uppercase">
                    {company.sector}
                  </span>
                  {company.highlight && (
                    <span className="font-label text-white/30 text-xs tracking-wide border border-white/20 px-2 py-0.5">
                      {company.highlight}
                    </span>
                  )}
                </div>

                {/* Company Name */}
                <h3 className="font-display text-white text-2xl font-semibold mb-3 group-hover:text-[#C9A84C] transition-colors duration-200">
                  {company.name}
                </h3>

                {/* Description */}
                <p className="font-body text-white/60 text-sm leading-relaxed mb-6">
                  {company.description}
                </p>

                {/* Meta */}
                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="flex gap-4">
                    {company.founded && (
                      <div>
                        <div className="font-label text-white/30 text-xs uppercase tracking-wide">Founded</div>
                        <div className="font-body text-white/70 text-sm">{company.founded}</div>
                      </div>
                    )}
                    {company.hq && (
                      <div>
                        <div className="font-label text-white/30 text-xs uppercase tracking-wide">HQ</div>
                        <div className="font-body text-white/70 text-sm">{company.hq}</div>
                      </div>
                    )}
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-white/30 group-hover:text-[#C9A84C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Background image strip */}
        <div className="mt-16 relative overflow-hidden h-48 fade-up">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/moped-portfolio-9PkWELcjdRYViTjG6WCoPH.webp"
            alt="Portfolio"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="font-display text-white text-2xl italic mb-2">28+ companies across 14 countries</p>
              <div className="gold-rule max-w-xs mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
