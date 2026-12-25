import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://dhanfunded.example.com";
  const routes = [
    "",
    "/launch-offer",
    "/instant-funding",
    "/rules",
    "/payouts",
    "/faq",
    "/about",
    "/contact",
    "/help",
    "/affiliate",
    "/status",
    "/checkout",
    "/legal/terms",
    "/legal/privacy",
    "/legal/refund",
    "/legal/risk-disclosure",
    "/legal/kyc-aml",
    "/legal/prohibited-practices",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
