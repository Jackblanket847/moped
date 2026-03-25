/*
 * MOPED Team Section — DB-wired version
 * Fetches team members from the database via tRPC
 */
import { useEffect, useRef } from "react";
import { Linkedin, Twitter, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Team() {
  const sectionRef = useRef<HTMLElement>(null);
  const { data: team = [], isLoading } = trpc.team.list.useQuery();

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
    <section id="team" ref={sectionRef} className="bg-[#EDE9E2] py-28 overflow-hidden">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-6 fade-up">
              <div className="w-8 h-px bg-[#C9A84C]" />
              <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
                Leadership
              </span>
            </div>
            <h2 className="font-display text-[#1B3A2D] text-5xl md:text-6xl font-bold italic leading-tight fade-up stagger-1">
              The People
              <br />
              <span className="text-[#C9A84C]">Behind Moped</span>
            </h2>
          </div>
          <p className="font-body text-[#8B8178] text-base leading-relaxed max-w-sm fade-up stagger-2">
            A team of seasoned operators, investors, and builders united by a shared belief in the power of patient capital.
          </p>
        </div>

        {/* Team Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={32} className="animate-spin text-[#C9A84C]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((member, i) => (
              <div
                key={member.id}
                className={`fade-up stagger-${Math.min(i + 1, 5)} group relative overflow-hidden bg-[#F5F2ED]`}
              >
                {/* Portrait */}
                <div className="relative overflow-hidden aspect-[3/4]">
                  {member.imageUrl ? (
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1B3A2D]/10 flex items-center justify-center">
                      <span className="font-display text-[#1B3A2D]/30 text-6xl font-bold">
                        {member.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-[#1B3A2D]/85 opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex flex-col justify-end p-6">
                    {member.bio && (
                      <p className="font-body text-white/90 text-sm leading-relaxed mb-4">{member.bio}</p>
                    )}
                    <div className="flex gap-3">
                      {member.linkedinUrl && (
                        <button
                          onClick={() => toast.info("LinkedIn profile coming soon.")}
                          className="w-8 h-8 border border-[#C9A84C]/50 flex items-center justify-center text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#1B3A2D] transition-colors duration-200"
                        >
                          <Linkedin size={14} />
                        </button>
                      )}
                      {member.twitterUrl && (
                        <button
                          onClick={() => toast.info("Twitter profile coming soon.")}
                          className="w-8 h-8 border border-[#C9A84C]/50 flex items-center justify-center text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#1B3A2D] transition-colors duration-200"
                        >
                          <Twitter size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 border-b-2 border-transparent group-hover:border-[#C9A84C] transition-colors duration-300">
                  <h3 className="font-display text-[#1B3A2D] text-xl font-semibold">{member.name}</h3>
                  <p className="font-label text-[#8B8178] text-xs tracking-[0.1em] uppercase mt-1">{member.title}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
