/*
 * MOPED — Home Page
 * Composes all sections: Hero, About, Portfolio, Team, News, Contact, Footer
 * Triggers DB seed on first load; shows MediaManager for admins
 */
import { useEffect, useRef, useState } from "react";
import { HardDrive } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Portfolio from "@/components/Portfolio";
import Team from "@/components/Team";
import News from "@/components/News";
import Contact from "@/components/Contact";
import MopedApp from "@/components/MopedApp";
import Footer from "@/components/Footer";
import MediaManager from "@/components/MediaManager";

export default function Home() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [mediaOpen, setMediaOpen] = useState(false);

  const seed = trpc.seed.run.useMutation({
    onSuccess: (data) => {
      if (data.message !== "Database seeded successfully.") return;
      toast.success("Content loaded from database.");
    },
    onError: () => {/* silent — seed is idempotent, errors are non-critical */},
  });

  // Auto-seed on first admin load — use a ref guard so it only fires once
  const seededRef = useRef(false);
  useEffect(() => {
    if (isAdmin && !seededRef.current) {
      seededRef.current = true;
      seed.mutate();
    }
  }, [isAdmin]);

  return (
    <div className="min-h-screen bg-[#F5F2ED]">
      <Navbar />
      <Hero />
      <About />
      <Portfolio />
      <MopedApp />
      <Team />
      <News />
      <Contact />
      <Footer />

      {/* Admin: floating Media Manager button */}
      {isAdmin && (
        <>
          <button
            onClick={() => setMediaOpen(true)}
            className="fixed bottom-6 right-6 z-40 bg-[#1B3A2D] border border-[#C9A84C]/40 text-[#C9A84C] p-3 shadow-lg hover:bg-[#2A5C45] transition-colors duration-200 group"
            title="Media Manager"
          >
            <HardDrive size={20} />
            <span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 bg-[#1B3A2D] text-white text-xs font-label tracking-wide px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              Media Manager
            </span>
          </button>
          <MediaManager open={mediaOpen} onClose={() => setMediaOpen(false)} />
        </>
      )}
    </div>
  );
}
