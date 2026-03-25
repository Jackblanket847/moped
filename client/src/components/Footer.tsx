/*
 * MOPED Footer
 * Design: Full-width dark forest green slab with gold rule, nav links, and legal
 */

const footerLinks = {
  Company: ["About", "Portfolio", "Team", "News", "Contact"],
  Sectors: ["Technology", "Real Estate", "Sustainable Industries", "Rental Pipeline", "TCC"],
  Legal: ["Privacy Policy", "Terms of Use", "Cookie Policy"],
};

function handleNav(label: string) {
  const map: Record<string, string> = {
    About: "#about",
    Portfolio: "#portfolio",
    Team: "#team",
    News: "#news",
    Contact: "#contact",
    "MOPED.app": "#moped-app",
    "Rental Pipeline": "#moped-app",
    TCC: "#about",
  };
  const href = map[label];
  if (href) {
    const el = document.querySelector(href);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }
}

export default function Footer() {
  return (
    <footer className="bg-[#0D2018] pt-20 pb-10">
      <div className="container">
        {/* Top row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 border border-[#C9A84C] flex items-center justify-center">
                <span className="font-display text-[#C9A84C] text-xl font-bold leading-none">M</span>
              </div>
              <span className="font-label text-white font-semibold tracking-[0.15em] text-sm uppercase">
                Moped
              </span>
            </div>
            <p className="font-body text-white/50 text-sm leading-relaxed max-w-xs mb-4">
              A global holding platform ministering service through Transitional Community Connection —
              growing knowledge, wisdom, and harmony across Technology, Real Estate, and Sustainable Industries.
            </p>
            <a
              href="https://moped.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-[#C9A84C] text-xs tracking-[0.15em] uppercase hover:text-[#E2C87A] transition-colors duration-200"
            >
              MOPED.app →
            </a>
            <div className="gold-rule-left max-w-[80px] mt-6" />
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase mb-5">
                {section}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <button
                      onClick={() => handleNav(link)}
                      className="font-body text-white/50 hover:text-white/90 text-sm transition-colors duration-200 text-left"
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Gold rule */}
        <div className="gold-rule mb-8" />

        {/* Bottom row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-label text-white/30 text-xs tracking-wide">
            © {new Date().getFullYear()} Moped Holdings, Inc. All rights reserved.
          </p>
          <p className="font-label text-white/20 text-xs tracking-wide">
            Technology · Real Estate · Sustainable Industries
          </p>
        </div>
      </div>
    </footer>
  );
}
