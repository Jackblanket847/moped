/**
 * MOPED — Stripe Products & Plans
 * Central definition of all purchasable products and subscription tiers.
 * Prices are in cents (USD).
 */

export interface Product {
  key: string;
  name: string;
  description: string;
  amountCents: number;
  currency: string;
  type: "one_time";
  features: string[];
  badge?: string;
}

export interface Plan {
  key: string;
  name: string;
  description: string;
  amountCents: number;
  currency: string;
  interval: "month" | "year";
  type: "subscription";
  features: string[];
  badge?: string;
  popular?: boolean;
}

export type PricingItem = Product | Plan;

// ─── One-Time Products ────────────────────────────────────────────────────────

export const PRODUCTS: Product[] = [
  {
    key: "deal_flow_report",
    name: "Deal Flow Report",
    description: "Quarterly deep-dive into Moped's investment pipeline, sector analysis, and emerging opportunities.",
    amountCents: 29900,
    currency: "usd",
    type: "one_time",
    features: [
      "Quarterly sector analysis",
      "Pipeline deal summaries",
      "Macro market commentary",
      "PDF + interactive dashboard",
    ],
  },
  {
    key: "investor_briefing",
    name: "Investor Briefing Pack",
    description: "Comprehensive portfolio performance report with financials, KPIs, and strategic outlook.",
    amountCents: 49900,
    currency: "usd",
    type: "one_time",
    badge: "Most Detailed",
    features: [
      "Full portfolio financials",
      "Per-company KPI breakdown",
      "12-month strategic outlook",
      "Analyst Q&A session (30 min)",
    ],
  },
];

// ─── Subscription Plans ───────────────────────────────────────────────────────

export const PLANS: Plan[] = [
  {
    key: "investor_monthly",
    name: "Investor Access",
    description: "Monthly access to Moped's investor portal, deal updates, and portfolio news.",
    amountCents: 9900,
    currency: "usd",
    interval: "month",
    type: "subscription",
    features: [
      "Investor portal access",
      "Monthly deal updates",
      "Portfolio news feed",
      "Email digest",
    ],
  },
  {
    key: "partner_monthly",
    name: "Partner Tier",
    description: "Full partner-level access with priority deal flow, direct team access, and co-investment opportunities.",
    amountCents: 29900,
    currency: "usd",
    interval: "month",
    type: "subscription",
    popular: true,
    badge: "Most Popular",
    features: [
      "Everything in Investor Access",
      "Priority deal flow notifications",
      "Direct team introductions",
      "Co-investment opportunities",
      "Quarterly strategy call",
    ],
  },
  {
    key: "enterprise_annual",
    name: "Enterprise Annual",
    description: "Annual enterprise partnership with bespoke reporting, dedicated relationship manager, and board-level access.",
    amountCents: 199900,
    currency: "usd",
    interval: "year",
    type: "subscription",
    badge: "Best Value",
    features: [
      "Everything in Partner Tier",
      "Dedicated relationship manager",
      "Bespoke portfolio reporting",
      "Board observer seat (select companies)",
      "Annual investor summit invitation",
    ],
  },
];

export const ALL_ITEMS: PricingItem[] = [...PRODUCTS, ...PLANS];

export function findProduct(key: string): Product | undefined {
  return PRODUCTS.find((p) => p.key === key);
}

export function findPlan(key: string): Plan | undefined {
  return PLANS.find((p) => p.key === key);
}

export function findItem(key: string): PricingItem | undefined {
  return ALL_ITEMS.find((i) => i.key === key);
}
