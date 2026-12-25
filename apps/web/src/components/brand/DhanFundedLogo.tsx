"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "dark" | "light";
  showWordmark?: boolean;
  animated?: boolean;
  className?: string;
}

export function DhanFundedLogo({
  variant = "dark",
  showWordmark = true,
  animated = true,
  className,
}: LogoProps) {
  const isLightText = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="DhanFunded logo mark"
      >
        <defs>
          <linearGradient id="dfBlueGrad" x1="18" y1="12" x2="56" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="0.55" stopColor="#3B82F6" />
            <stop offset="1" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        {/* Subtle upward candlestick accent bar (left) */}
        <motion.rect
          x="8"
          y="36"
          width="6.5"
          height="16"
          rx="1.5"
          fill="#38BDF8"
          initial={animated ? { scaleY: 0, opacity: 0 } : false}
          animate={{ scaleY: 1, opacity: 1 }}
          style={{ originY: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />

        {/* Inner vertical growth/candlestick bar */}
        <motion.rect
          x="26"
          y="22"
          width="6.5"
          height="18"
          rx="1.5"
          fill="#2563EB"
          initial={animated ? { scaleY: 0, opacity: 0 } : false}
          animate={{ scaleY: 1, opacity: 1 }}
          style={{ originY: 1 }}
          transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
        />

        {/* Stylized geometric letter D */}
        <motion.path
          d="M19 13H34C45.598 13 55 22.402 55 34C55 45.598 45.598 55 34 55H19V33H26.5V47.5H34C41.456 47.5 47.5 41.456 47.5 34C47.5 26.544 41.456 20.5 34 20.5H19V13Z"
          fill="url(#dfBlueGrad)"
          initial={animated ? { opacity: 0, pathLength: 0.2 } : false}
          animate={{ opacity: 1, pathLength: 1 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
      </svg>

      {showWordmark && (
        <span className="flex items-baseline text-[19px] font-bold tracking-tight">
          <span className={isLightText ? "text-white" : "text-slate-900"}>Dhan</span>
          <span className={isLightText ? "text-sky-400" : "text-blue-600"}>Funded</span>
        </span>
      )}
    </span>
  );
}
