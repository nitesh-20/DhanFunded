import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "DhanFunded — Your Skill. Our Capital. Your Freedom.",
    template: "%s | DhanFunded",
  },
  description:
    "Modern instant funding proprietary trading platform with zero evaluation phases, deterministic risk management, transparent rules, and daily payout eligibility.",
  openGraph: {
    title: "DhanFunded — Dhan Instant Funding Account",
    description:
      "Your Skill. Our Capital. Your Freedom. Simple instant funding rules with zero evaluation phases and transparent risk management.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
