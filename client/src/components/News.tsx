/*
 * MOPED News Section — DB-wired version
 * Fetches news articles from the database via tRPC
 */
import { useEffect, useRef } from "react";
import { ArrowUpRight, Loader2, Calendar } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function News() {
  const sectionRef = useRef<HTMLElement>(null);
  const { data: articles = [], isLoading } = trpc.news.list.useQuery({ limit: 6 });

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

  const featured = articles.find((a) => a.featured);
  const rest = articles.filter((a) => !a.featured || a.id !== featured?.id).slice(0, 5);

  return (
    <section id="news" ref={sectionRef} className="bg-[#F5F2ED] py-28 overflow-hidden">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-6 fade-up">
              <div className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
                Latest News
              </span>
            </div>
            <h2 className="font-display text-[#1B3A2D] text-5xl md:text-6xl font-bold italic leading-tight fade-up stagger-1">
              Insights &amp;
              <br />
              <span className="text-[#C9A84C]">Announcements</span>
            </h2>
          </div>
          <p className="font-body text-[#8B8178] text-base leading-relaxed max-w-sm fade-up stagger-2">
            The latest from Moped — acquisitions, portfolio milestones, and perspectives on the industries we invest in.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={32} className="animate-spin text-[#C9A84C]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 border border-[#C9A84C]/20">
            {/* Featured Article */}
            {featured && (
              <div
                className="lg:col-span-2 fade-up group cursor-pointer border-r border-[#C9A84C]/20 p-10 hover:bg-[#EDE9E2] transition-colors duration-300"
                onClick={() => toast.info(`"${featured.title}" — full article coming soon.`)}
              >
                <div className="flex items-center gap-3 mb-6">
                  {featured.category && (
                    <span className="font-label text-[#C9A84C] text-xs tracking-[0.15em] uppercase">
                      {featured.category}
                    </span>
                  )}
                  <span className="w-1 h-1 bg-[#C9A84C]/40 rounded-full" />
                  <span className="font-label text-[#8B8178] text-xs tracking-wide uppercase">Featured</span>
                </div>
                <h3 className="font-display text-[#1B3A2D] text-3xl md:text-4xl font-bold italic leading-tight mb-4 group-hover:text-[#2A5C45] transition-colors duration-200">
                  {featured.title}
                </h3>
                {featured.excerpt && (
                  <p className="font-body text-[#8B8178] text-base leading-relaxed mb-8">
                    {featured.excerpt}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#8B8178]">
                    <Calendar size={13} />
                    <span className="font-label text-xs tracking-wide">{formatDate(featured.publishedAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 font-label text-[#C9A84C] text-xs tracking-[0.1em] uppercase group-hover:gap-3 transition-all duration-200">
                    Read More
                    <ArrowUpRight size={14} />
                  </div>
                </div>
              </div>
            )}

            {/* Article List */}
            <div className="flex flex-col divide-y divide-[#C9A84C]/20">
              {rest.map((article, i) => (
                <div
                  key={article.id}
                  className={`fade-up stagger-${Math.min(i + 2, 5)} group cursor-pointer p-6 hover:bg-[#EDE9E2] transition-colors duration-300`}
                  onClick={() => toast.info(`"${article.title}" — full article coming soon.`)}
                >
                  {article.category && (
                    <span className="font-label text-[#C9A84C] text-xs tracking-[0.12em] uppercase block mb-2">
                      {article.category}
                    </span>
                  )}
                  <h4 className="font-display text-[#1B3A2D] text-lg font-semibold leading-snug mb-3 group-hover:text-[#2A5C45] transition-colors duration-200">
                    {article.title}
                  </h4>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[#8B8178]">
                      <Calendar size={11} />
                      <span className="font-label text-xs tracking-wide">{formatDate(article.publishedAt)}</span>
                    </div>
                    <ArrowUpRight size={13} className="text-[#C9A84C] opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
