/*
 * MOPED Contact Section
 * Form wired to tRPC contact.submit — persists to DB + triggers owner notification
 */
import { useEffect, useRef, useState } from "react";
import { Send, MapPin, Mail, Phone, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const submit = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Message sent! We'll be in touch shortly.");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to send message. Please try again.");
    },
  });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    submit.mutate(form);
  };

  return (
    <section id="contact" ref={sectionRef} className="relative py-28 overflow-hidden">
      {/* TCC Journey Complete Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-contact-bg-YtvUBeKeEhbeWSUEFvBPMw.webp')` }}
      />
      {/* Deep forest overlay for readability */}
      <div className="absolute inset-0 bg-[#1B3A2D]/90" />
      <div className="container relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 fade-up relative z-10">
          <div className="w-8 h-px bg-[#C9A84C]" />
          <span className="font-label text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
            Get in Touch
          </span>
        </div>
        <h2 className="font-display text-white text-5xl md:text-6xl font-bold italic leading-tight mb-16 fade-up stagger-1">
          Let's Start a
          <br />
          <span className="text-[#C9A84C]">Conversation</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
          {/* Left: Info */}
          <div className="lg:col-span-2 fade-up stagger-2">
            <p className="font-body text-white/70 text-lg leading-relaxed mb-10">
              Whether you're a founder seeking a long-term partner, an investor interested in co-investment opportunities,
              or a business looking to join the Moped family — we'd love to hear from you.
            </p>

            <div className="space-y-6 mb-10">
              {[
                { icon: <MapPin size={16} />, label: "Headquarters", value: "One Moped Plaza, New York, NY 10004" },
                { icon: <Mail size={16} />, label: "Email", value: "contact@moped.com" },
                { icon: <Phone size={16} />, label: "Phone", value: "+1 (212) 555-0100" },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <div className="w-8 h-8 border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-label text-white/30 text-xs tracking-[0.1em] uppercase mb-0.5">{item.label}</div>
                    <div className="font-body text-white/80 text-sm">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact image */}
            <div className="relative overflow-hidden h-48">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-hero-bg-89cdANSFHYs9EvfgE9VpCf.webp"
                alt="TCC Selma to Montgomery trail walk — community in motion"
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#C9A84C]" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#C9A84C]" />
            </div>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-3 fade-up stagger-3">
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full min-h-64 text-center py-16">
                <div className="w-16 h-16 border-2 border-[#C9A84C] flex items-center justify-center mb-6">
                  <Send size={24} className="text-[#C9A84C]" />
                </div>
                <h3 className="font-display text-white text-3xl font-bold italic mb-3">Message Received</h3>
                <p className="font-body text-white/60 text-base max-w-sm">
                  Thank you for reaching out. A member of our team will respond within 2 business days.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ name: "", email: "", company: "", subject: "", message: "" }); }}
                  className="mt-8 font-label text-xs tracking-[0.12em] uppercase border border-[#C9A84C]/40 text-[#C9A84C] px-6 py-3 hover:bg-[#C9A84C] hover:text-[#1B3A2D] transition-colors duration-200"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="font-label text-white/50 text-xs tracking-[0.1em] uppercase block mb-2">
                      Full Name <span className="text-[#C9A84C]">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alexander Voss"
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 px-4 py-3 font-body text-sm focus:outline-none focus:border-[#C9A84C]/60 transition-colors duration-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-label text-white/50 text-xs tracking-[0.1em] uppercase block mb-2">
                      Email Address <span className="text-[#C9A84C]">*</span>
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 px-4 py-3 font-body text-sm focus:outline-none focus:border-[#C9A84C]/60 transition-colors duration-200"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="font-label text-white/50 text-xs tracking-[0.1em] uppercase block mb-2">
                      Company
                    </label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Your Company"
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 px-4 py-3 font-body text-sm focus:outline-none focus:border-[#C9A84C]/60 transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="font-label text-white/50 text-xs tracking-[0.1em] uppercase block mb-2">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Investment Inquiry"
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 px-4 py-3 font-body text-sm focus:outline-none focus:border-[#C9A84C]/60 transition-colors duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-label text-white/50 text-xs tracking-[0.1em] uppercase block mb-2">
                    Message <span className="text-[#C9A84C]">*</span>
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your business, investment interest, or inquiry..."
                    rows={6}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 px-4 py-3 font-body text-sm focus:outline-none focus:border-[#C9A84C]/60 transition-colors duration-200 resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submit.isPending}
                  className="w-full font-label text-sm tracking-[0.12em] uppercase bg-[#C9A84C] text-[#1B3A2D] px-8 py-4 font-semibold hover:bg-[#E2C87A] transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {submit.isPending ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
