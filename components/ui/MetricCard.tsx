"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface MetricCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  delta?: number;
  className?: string;
  color?: "cyan" | "violet" | "gold" | "positive" | "negative" | "default";
}

const colorMap = {
  cyan: "text-[--cyan]",
  violet: "text-[--violet]",
  gold: "text-[--gold]",
  positive: "text-[--positive]",
  negative: "text-[--negative]",
  default: "text-[--text]",
};

export function MetricCard({
  label,
  value,
  subtitle,
  delta,
  className,
  color = "default",
}: MetricCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "bg-[--bg-card] border border-[--border] rounded-lg p-4 flex flex-col",
        className
      )}
    >
      <p className="text-[10px] uppercase tracking-wider text-[--text-muted] font-mono mb-2">
        {label}
      </p>
      <p className={cn("text-3xl font-bold font-mono tabular-nums", colorMap[color])}>
        {value}
      </p>
      {delta !== undefined && (
        <p
          className={cn(
            "text-xs font-mono mt-1",
            delta > 0 ? "text-[--positive]" : delta < 0 ? "text-[--negative]" : "text-[--text-dim]"
          )}
        >
          {delta > 0 ? "+" : ""}
          {delta.toFixed(1)}
        </p>
      )}
      {subtitle && (
        <p className="text-[10px] text-[--text-dim] mt-1">{subtitle}</p>
      )}
    </motion.div>
  );
}
