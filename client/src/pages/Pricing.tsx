import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle2, Loader2, ArrowLeft, Zap, Shield, Star } from "lucide-react";
import { Link } from "wouter";

function formatPrice(cents: number, interval?: string) {
  const dollars = (cents / 100).toFixed(0);
  return interval ? `$${dollars}/${interval === "year" ? "yr" : "mo"}` : `$${dollars}`;
}

export default function Pricing() {
  const { isAuthenticated } = useAuth();
  const { data: catalog, isLoading } = trpc.payment.catalog.useQuery();
  const createSession = trpc.payment.createCheckoutSession.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Redirecting to secure checkout…");
      window.open(url, "_blank");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to start checkout. Please try again.");
    },
  });

  function handlePurchase(itemKey: string) {
    if (!isAuthenticated) {
      toast.info("Please sign in to continue.");
      window.location.href = getLoginUrl();
      return;
    }
    createSession.mutate({ itemKey, origin: window.location.origin });
  }

  return (
    <div className="min-h-screen" style={{ background: "#F5F2ED", color: "#1B3A2D" }}>
      {/* Header */}
      <div className="border-b border-[#1B3A2D]/10 py-4 px-6 flex items-center gap-4">
        <Link href="/">
          <button className="flex items-center gap-2 text-sm font-medium text-[#1B3A2D]/60 hover:text-[#1B3A2D] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Moped
          </button>
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-20">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-[#C9A84C]/10 border border-[#C9A84C]/30 rounded-full px-4 py-1.5 text-sm font-medium text-[#C9A84C] mb-6">
            <Zap className="w-3.5 h-3.5" />
            Investor Access
          </div>
          <h1
            className="text-5xl md:text-6xl font-bold mb-6 leading-tight"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}
          >
            Access Moped's<br />
            <span style={{ color: "#C9A84C" }}>Investment Intelligence</span>
          </h1>
          <p className="text-lg text-[#1B3A2D]/60 max-w-2xl mx-auto leading-relaxed">
            From one-time research reports to full partner-level access, choose the tier that
            matches your investment ambitions.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" />
          </div>
        ) : (
          <>
            {/* One-Time Products */}
            <section className="mb-20">
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px flex-1 bg-[#1B3A2D]/10" />
                <span className="text-xs font-semibold tracking-widest uppercase text-[#1B3A2D]/40">
                  One-Time Reports
                </span>
                <div className="h-px flex-1 bg-[#1B3A2D]/10" />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {catalog?.products.map((product) => (
                  <div
                    key={product.key}
                    className="relative bg-white rounded-2xl p-8 shadow-sm border border-[#1B3A2D]/8 hover:shadow-md transition-shadow"
                  >
                    {product.badge && (
                      <Badge
                        className="absolute top-4 right-4 text-xs"
                        style={{ background: "#C9A84C", color: "#fff" }}
                      >
                        {product.badge}
                      </Badge>
                    )}
                    <div className="mb-4">
                      <p className="text-xs font-semibold tracking-widest uppercase text-[#C9A84C] mb-2">
                        Report
                      </p>
                      <h3
                        className="text-2xl font-bold mb-2"
                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                      >
                        {product.name}
                      </h3>
                      <p className="text-[#1B3A2D]/60 text-sm leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                    <ul className="space-y-2 mb-8">
                      {product.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-[#1B3A2D]/70">
                          <CheckCircle2 className="w-4 h-4 text-[#C9A84C] mt-0.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-3xl font-bold"
                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                      >
                        {formatPrice(product.amountCents)}
                      </span>
                      <Button
                        onClick={() => handlePurchase(product.key)}
                        disabled={createSession.isPending}
                        className="px-6"
                        style={{ background: "#1B3A2D", color: "#F5F2ED" }}
                      >
                        {createSession.isPending && createSession.variables?.itemKey === product.key ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : null}
                        Purchase
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Subscription Plans */}
            <section>
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px flex-1 bg-[#1B3A2D]/10" />
                <span className="text-xs font-semibold tracking-widest uppercase text-[#1B3A2D]/40">
                  Subscription Plans
                </span>
                <div className="h-px flex-1 bg-[#1B3A2D]/10" />
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {catalog?.plans.map((plan) => (
                  <div
                    key={plan.key}
                    className={`relative rounded-2xl p-8 border transition-shadow hover:shadow-lg ${
                      plan.popular
                        ? "bg-[#1B3A2D] text-[#F5F2ED] shadow-xl border-[#1B3A2D]"
                        : "bg-white border-[#1B3A2D]/8 shadow-sm"
                    }`}
                  >
                    {plan.badge && (
                      <Badge
                        className="absolute top-4 right-4 text-xs"
                        style={
                          plan.popular
                            ? { background: "#C9A84C", color: "#fff" }
                            : { background: "#1B3A2D", color: "#F5F2ED" }
                        }
                      >
                        {plan.badge}
                      </Badge>
                    )}
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        {plan.popular ? (
                          <Star className="w-4 h-4 text-[#C9A84C]" />
                        ) : (
                          <Shield className="w-4 h-4 text-[#C9A84C]" />
                        )}
                        <p
                          className="text-xs font-semibold tracking-widest uppercase"
                          style={{ color: "#C9A84C" }}
                        >
                          {plan.interval === "year" ? "Annual" : "Monthly"}
                        </p>
                      </div>
                      <h3
                        className="text-2xl font-bold mb-2"
                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                      >
                        {plan.name}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          plan.popular ? "text-[#F5F2ED]/70" : "text-[#1B3A2D]/60"
                        }`}
                      >
                        {plan.description}
                      </p>
                    </div>
                    <ul className="space-y-2 mb-8">
                      {plan.features.map((f) => (
                        <li
                          key={f}
                          className={`flex items-start gap-2 text-sm ${
                            plan.popular ? "text-[#F5F2ED]/80" : "text-[#1B3A2D]/70"
                          }`}
                        >
                          <CheckCircle2
                            className="w-4 h-4 mt-0.5 shrink-0"
                            style={{ color: "#C9A84C" }}
                          />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between">
                      <span
                        className="text-3xl font-bold"
                        style={{ fontFamily: "'Cormorant Garamond', serif" }}
                      >
                        {formatPrice(plan.amountCents, plan.interval)}
                      </span>
                      <Button
                        onClick={() => handlePurchase(plan.key)}
                        disabled={createSession.isPending}
                        className="px-6"
                        style={
                          plan.popular
                            ? { background: "#C9A84C", color: "#1B3A2D" }
                            : { background: "#1B3A2D", color: "#F5F2ED" }
                        }
                      >
                        {createSession.isPending && createSession.variables?.itemKey === plan.key ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : null}
                        Subscribe
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Trust badges */}
            <div className="mt-16 text-center">
              <p className="text-sm text-[#1B3A2D]/40 mb-4">
                Secure payments powered by Stripe. Test with card{" "}
                <code className="bg-[#1B3A2D]/5 px-1.5 py-0.5 rounded text-xs">
                  4242 4242 4242 4242
                </code>
              </p>
              <div className="flex justify-center gap-8 text-xs text-[#1B3A2D]/30 font-medium tracking-wider uppercase">
                <span>256-bit SSL</span>
                <span>·</span>
                <span>PCI Compliant</span>
                <span>·</span>
                <span>Cancel Anytime</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
