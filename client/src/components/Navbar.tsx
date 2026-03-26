/*
 * MOPED Navbar
 * Design: Quiet Luxury — Forest green sticky nav with notification bell
 */
import { useState, useEffect } from "react";
import { Menu, X, Bell } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import NotificationPanel from "./NotificationPanel";
import { Link } from "wouter";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "MOPED.app", href: "#moped-app" },
  { label: "Team", href: "#team" },
  { label: "News", href: "#news" },
  { label: "Contact", href: "#contact" },
];

const pageLinks = [
  { label: "TCC", href: "/tcc" },
  { label: "Pricing", href: "/pricing" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const { data: unreadCount = 0 } = trpc.notifications.unreadCount.useQuery(undefined, {
    enabled: isAdmin,
    refetchInterval: 30000,
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      const offset = 80;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#1B3A2D]/95 backdrop-blur-md shadow-lg shadow-black/10"
            : "bg-transparent"
        }`}
      >
        <div className="container">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className="flex items-center gap-3 group"
            >
              <div className="w-9 h-9 border border-[#C9A84C] flex items-center justify-center">
                <span className="font-display text-[#C9A84C] text-lg font-bold leading-none">M</span>
              </div>
              <span className="font-label text-white font-semibold tracking-[0.15em] text-sm uppercase">
                Moped
              </span>
            </a>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleNavClick(link.href)}
                  className="font-label text-white/80 hover:text-[#C9A84C] text-xs tracking-[0.12em] uppercase transition-colors duration-200 relative group"
                >
                  {link.label}
                  <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-[#C9A84C] group-hover:w-full transition-all duration-300" />
                </button>
              ))}

              {/* Notification Bell (admin only) */}
              {isAdmin && (
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative text-white/70 hover:text-[#C9A84C] transition-colors duration-200"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#C9A84C] text-[#1B3A2D] text-[10px] font-bold rounded-full flex items-center justify-center font-label">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              )}

              <Link href="/tcc">
                <span className="font-label text-white/80 hover:text-[#C9A84C] text-xs tracking-[0.12em] uppercase transition-colors duration-200 cursor-pointer">
                  TCC
                </span>
              </Link>
              <Link href="/pricing">
                <span className="font-label text-white/80 hover:text-[#C9A84C] text-xs tracking-[0.12em] uppercase transition-colors duration-200 cursor-pointer">
                  Pricing
                </span>
              </Link>

              <button
                onClick={() => handleNavClick("#contact")}
                className="font-label text-xs tracking-[0.12em] uppercase bg-[#C9A84C] text-[#1B3A2D] px-5 py-2.5 font-semibold hover:bg-[#E2C87A] transition-colors duration-200"
              >
                Get in Touch
              </button>
            </nav>

            {/* Mobile right side */}
            <div className="md:hidden flex items-center gap-3">
              {isAdmin && (
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="relative text-white/70 hover:text-[#C9A84C] transition-colors duration-200"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#C9A84C] text-[#1B3A2D] text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              )}
              <button
                className="text-white p-2"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden bg-[#1B3A2D] border-t border-white/10 overflow-hidden transition-all duration-300 ${
            menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <nav className="container py-6 flex flex-col gap-4">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href)}
                className="font-label text-white/80 hover:text-[#C9A84C] text-sm tracking-[0.1em] uppercase text-left transition-colors duration-200"
              >
                {link.label}
              </button>
            ))}
            <Link href="/tcc">
              <span className="font-label text-white/80 hover:text-[#C9A84C] text-sm tracking-[0.1em] uppercase block transition-colors duration-200">
                TCC
              </span>
            </Link>
            <Link href="/pricing">
              <span className="font-label text-white/80 hover:text-[#C9A84C] text-sm tracking-[0.1em] uppercase block transition-colors duration-200">
                Pricing
              </span>
            </Link>
            <button
              onClick={() => handleNavClick("#contact")}
              className="font-label text-xs tracking-[0.12em] uppercase bg-[#C9A84C] text-[#1B3A2D] px-5 py-3 font-semibold hover:bg-[#E2C87A] transition-colors duration-200 text-left mt-2"
            >
              Get in Touch
            </button>
          </nav>
        </div>
      </header>

      {/* Notification Panel */}
      {isAdmin && (
        <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
      )}
    </>
  );
}
