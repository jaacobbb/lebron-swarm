import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

interface SimulationBadgeProps {
  compact?: boolean;
  className?: string;
}

export function SimulationBadge({ compact, className }: SimulationBadgeProps) {
  if (compact) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20",
          className
        )}
      >
        <AlertTriangle className="w-2.5 h-2.5" />
        AI Simulation
      </span>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-2 p-3 rounded-md bg-amber-500/5 border border-amber-500/15",
        className
      )}
    >
      <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
      <p className="text-[11px] text-amber-400/80 leading-relaxed">
        <span className="font-semibold">AI SIMULATION — NOT AN ACTUAL QUOTE.</span>{" "}
        This is an AI-generated perspective simulation based on broad, publicly
        associated basketball viewpoints. It is not a quote, endorsement, or
        authentic statement from the person named.
      </p>
    </div>
  );
}
