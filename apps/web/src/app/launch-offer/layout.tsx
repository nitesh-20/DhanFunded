import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "$2,500 Instant Account — Just $1 (₹84)",
  description:
    "Skip the evaluation and explore the DhanFunded $2,500 Instant Funding Launch Offer for just $1 (₹84 promotional sandbox price). Transparent rules, 3% daily DD, 4% max DD, 1% floating loss.",
  openGraph: {
    title: "DhanFunded — $2,500 Instant Account. Just $1.",
    description:
      "No evaluation phases. No profit targets. 3% Daily DD ($75), 4% Static Max DD ($100), 1% Floating Loss ($25). Sandbox launch offer.",
  },
};

export default function LaunchOfferLayout({ children }: { children: React.ReactNode }) {
  return children;
}
