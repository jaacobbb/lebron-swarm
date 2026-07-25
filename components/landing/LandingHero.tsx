"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { MiniNetwork } from "@/components/ui/MiniNetwork";
import type { AggregatedMetrics } from "@/lib/experiment/schemas";

export function LandingHero({ metrics: _metrics }: { metrics: AggregatedMetrics }) {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center pt-14 overflow-hidden">
      {/* Background network */}
      <div className="absolute inset-0 opacity-30">
        <MiniNetwork className="w-full h-full" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[--bg]/50 to-[--bg]" />

      {/* Grid lines */}
      <div className="absolute inset-0 bg-grid opacity-20" />

      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
        <p className="font-mono text-xs tracking-[0.3em] text-[--cyan] mb-4 uppercase">
          Interactive Simulation Experiment
        </p>
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight mb-4">
          <span className="text-[--text]">LEGACY</span>
          <span className="text-[--text-dim]">{"//"}&#8203;</span>
          <span className="text-[--cyan]">SHIFT</span>
        </h1>
        <p className="text-lg sm:text-xl text-[--text-muted] max-w-2xl mx-auto mb-4 leading-relaxed">
          100 simulated basketball minds. One headline.
          <br className="hidden sm:block" />
          A measurable rewrite of history.
        </p>
        <p className="text-sm text-[--text-dim] max-w-lg mx-auto mb-10 italic">
          Can one breaking-news headline rewrite basketball history before
          LeBron has even played a game?
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/network"
            className="group flex items-center gap-2 px-8 py-3 bg-[--cyan] text-[--bg] font-semibold rounded-md hover:brightness-110 transition-all"
          >
            ENTER THE SWARM
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/story"
            className="flex items-center gap-2 px-8 py-3 border border-[--border-light] text-[--text] rounded-md hover:bg-[--bg-card] transition-colors"
          >
            <Play className="w-4 h-4" />
            WATCH THE EXPERIMENT
          </Link>
        </div>
      </div>
    </section>
  );
}
