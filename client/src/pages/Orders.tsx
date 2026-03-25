import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, ShoppingBag, RefreshCw } from "lucide-react";
import { Link } from "wouter";

const statusColors: Record<string, string> = {
  paid: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-gray-100 text-gray-600",
  active: "bg-green-100 text-green-700",
  canceled: "bg-gray-100 text-gray-600",
  past_due: "bg-red-100 text-red-700",
  trialing: "bg-blue-100 text-blue-700",
  incomplete: "bg-yellow-100 text-yellow-700",
};

export default function Orders() {
  const { isAuthenticated, loading } = useAuth();

  const { data: orders, isLoading: ordersLoading } = trpc.payment.myOrders.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: subs, isLoading: subsLoading } = trpc.payment.mySubscriptions.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const cancelSub = trpc.payment.cancelSubscription.useMutation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F5F2ED" }}>
        <Loader2 className="w-8 h-8 animate-spin text-[#C9A84C]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center text-center px-6"
        style={{ background: "#F5F2ED", color: "#1B3A2D" }}
      >
        <ShoppingBag className="w-12 h-12 text-[#C9A84C] mb-4" />
        <h2
          className="text-3xl font-bold mb-3"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}
        >
          Sign In Required
        </h2>
        <p className="text-[#1B3A2D]/60 mb-6">Please sign in to view your orders and subscriptions.</p>
        <Button
          onClick={() => (window.location.href = getLoginUrl())}
          style={{ background: "#1B3A2D", color: "#F5F2ED" }}
        >
          Sign In
        </Button>
      </div>
    );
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

      <div className="max-w-4xl mx-auto px-6 py-16">
        <h1
          className="text-4xl font-bold mb-2"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}
        >
          My Orders & Subscriptions
        </h1>
        <p className="text-[#1B3A2D]/50 mb-12 text-sm">
          View your purchase history and manage active subscriptions.
        </p>

        {/* Subscriptions */}
        <section className="mb-12">
          <h2 className="text-xs font-semibold tracking-widest uppercase text-[#1B3A2D]/40 mb-4">
            Active Subscriptions
          </h2>
          {subsLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-[#C9A84C]" />
          ) : !subs || subs.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border border-[#1B3A2D]/8">
              <p className="text-[#1B3A2D]/40 text-sm mb-4">No active subscriptions.</p>
              <Link href="/pricing">
                <Button size="sm" style={{ background: "#1B3A2D", color: "#F5F2ED" }}>
                  View Plans
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {subs.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white rounded-xl p-6 border border-[#1B3A2D]/8 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-sm">{sub.planName}</p>
                    <p className="text-xs text-[#1B3A2D]/40 mt-0.5">
                      {sub.currentPeriodEnd
                        ? `Renews ${new Date(sub.currentPeriodEnd).toLocaleDateString()}`
                        : "—"}
                      {sub.cancelAtPeriodEnd && " · Cancels at period end"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={statusColors[sub.status] ?? "bg-gray-100 text-gray-600"}>
                      {sub.status}
                    </Badge>
                    {sub.status === "active" && !sub.cancelAtPeriodEnd && sub.stripeSubscriptionId && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs gap-1 border-[#1B3A2D]/20"
                        disabled={cancelSub.isPending}
                        onClick={() =>
                          cancelSub.mutate({ subscriptionId: sub.stripeSubscriptionId! })
                        }
                      >
                        <RefreshCw className="w-3 h-3" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Orders */}
        <section>
          <h2 className="text-xs font-semibold tracking-widest uppercase text-[#1B3A2D]/40 mb-4">
            Purchase History
          </h2>
          {ordersLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-[#C9A84C]" />
          ) : !orders || orders.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border border-[#1B3A2D]/8">
              <p className="text-[#1B3A2D]/40 text-sm mb-4">No purchases yet.</p>
              <Link href="/pricing">
                <Button size="sm" style={{ background: "#1B3A2D", color: "#F5F2ED" }}>
                  Browse Products
                </Button>
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[#1B3A2D]/8 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1B3A2D]/5">
                    <th className="text-left px-6 py-3 text-xs font-semibold tracking-wider text-[#1B3A2D]/40 uppercase">
                      Product
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold tracking-wider text-[#1B3A2D]/40 uppercase">
                      Amount
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold tracking-wider text-[#1B3A2D]/40 uppercase">
                      Status
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold tracking-wider text-[#1B3A2D]/40 uppercase">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-[#1B3A2D]/5 last:border-0">
                      <td className="px-6 py-4 font-medium">{order.productName}</td>
                      <td className="px-6 py-4 text-[#1B3A2D]/60">
                        ${(order.amountCents / 100).toFixed(2)} {order.currency.toUpperCase()}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={statusColors[order.status] ?? "bg-gray-100 text-gray-600"}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-[#1B3A2D]/40 text-xs">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
