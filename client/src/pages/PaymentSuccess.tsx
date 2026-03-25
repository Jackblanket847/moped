import { useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import { Link, useSearch } from "wouter";

export default function PaymentSuccess() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const sessionId = params.get("session_id") ?? "";

  const { data: session, isLoading, isError } = trpc.payment.getSession.useQuery(
    { sessionId },
    { enabled: !!sessionId }
  );

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: "#F5F2ED", color: "#1B3A2D" }}
    >
      {isLoading ? (
        <Loader2 className="w-10 h-10 animate-spin text-[#C9A84C]" />
      ) : isError || !session ? (
        <div>
          <p className="text-[#1B3A2D]/60 mb-4">Could not load session details.</p>
          <Link href="/pricing">
            <Button style={{ background: "#1B3A2D", color: "#F5F2ED" }}>
              Back to Pricing
            </Button>
          </Link>
        </div>
      ) : (
        <div className="max-w-md w-full">
          <div className="w-20 h-20 rounded-full bg-[#C9A84C]/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-[#C9A84C]" />
          </div>
          <h1
            className="text-4xl font-bold mb-3"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}
          >
            Payment Confirmed
          </h1>
          <p className="text-[#1B3A2D]/60 mb-8 leading-relaxed">
            Thank you{session.customerEmail ? `, ${session.customerEmail}` : ""}. Your payment of{" "}
            <strong>
              ${((session.amountTotal ?? 0) / 100).toFixed(2)}{" "}
              {session.currency?.toUpperCase()}
            </strong>{" "}
            has been received. You'll receive a confirmation email shortly.
          </p>

          {session.lineItems.length > 0 && (
            <div className="bg-white rounded-xl p-6 mb-8 text-left border border-[#1B3A2D]/8">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3A2D]/40 mb-3">
                Order Summary
              </p>
              {session.lineItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-[#1B3A2D]/5 last:border-0">
                  <span className="text-sm font-medium">{item.description}</span>
                  <span className="text-sm text-[#1B3A2D]/60">
                    ${((item.amount_total ?? 0) / 100).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/">
              <Button variant="outline" className="gap-2 border-[#1B3A2D]/20">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
            <Link href="/orders">
              <Button style={{ background: "#1B3A2D", color: "#F5F2ED" }}>
                View My Orders
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
