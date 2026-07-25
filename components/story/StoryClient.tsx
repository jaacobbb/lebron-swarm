"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { AggregatedMetrics } from "@/lib/experiment/schemas";
import type { FullPersonaRecord } from "@/lib/experiment/data";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize,
  EyeOff,
} from "lucide-react";
import Link from "next/link";

interface Props {
  metrics: AggregatedMetrics;
  responses: FullPersonaRecord[];
}

const TOTAL_SCENES = 8;

export function StoryClient({ metrics, responses }: Props) {
  const searchParams = useSearchParams();
  const cleanMode = searchParams.get("clean") === "1";
  const isVertical = searchParams.get("aspect") === "vertical";
  const [scene, setScene] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(cleanMode);

  // Select notable reactions
  const sortedByPositive = [...responses].sort((a, b) => b.final.legacyDelta - a.final.legacyDelta);
  const sortedByNegative = [...responses].sort((a, b) => a.final.legacyDelta - b.final.legacyDelta);
  const sortedByRankUp = [...responses].sort(
    (a, b) => (a.final.finalLebronRank - a.baseline.lebronAllTimeRank) - (b.final.finalLebronRank - b.baseline.lebronAllTimeRank)
  );
  const sortedByRankDown = [...responses].sort(
    (a, b) => (b.final.finalLebronRank - b.baseline.lebronAllTimeRank) - (a.final.finalLebronRank - a.baseline.lebronAllTimeRank)
  );
  const sortedByConfidence = [...responses]
    .filter((r) => r.final.lebronMovement === "unchanged")
    .sort((a, b) => b.final.confidence - a.final.confidence);

  const notableReactions = [
    { ...sortedByPositive[0], label: "Most Positive" },
    { ...sortedByNegative[0], label: "Most Negative" },
    { ...sortedByRankUp[0], label: "Biggest Rank Increase" },
    { ...sortedByRankDown[0], label: "Biggest Rank Decrease" },
    ...(sortedByConfidence[0] ? [{ ...sortedByConfidence[0], label: "Most Confident Unchanged" }] : []),
  ].filter(Boolean).slice(0, 6);

  // Baseline top 5 consensus
  const baselineConsensus = getTopFiveConsensus(responses, "baseline");
  const _finalConsensus = getTopFiveConsensus(responses, "final");

  // Autoplay
  useEffect(() => {
    if (!autoplay) return;
    const timer = setTimeout(() => {
      if (scene < TOTAL_SCENES - 1) setScene(scene + 1);
      else setAutoplay(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [autoplay, scene]);

  // Keyboard
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" && scene < TOTAL_SCENES - 1) setScene(scene + 1);
      if (e.key === "ArrowLeft" && scene > 0) setScene(scene - 1);
      if (e.key === " ") { e.preventDefault(); setAutoplay(!autoplay); }
      if (e.key === "h") setControlsHidden(!controlsHidden);
      if (e.key === "Escape") setControlsHidden(false);
      if (e.key === "f") document.documentElement.requestFullscreen?.();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [scene, autoplay, controlsHidden]);

  const goatSwing = Math.abs(metrics.lebronGoatProbSwing).toFixed(1);

  return (
    <div
      className={`h-screen w-screen bg-[--bg] flex flex-col overflow-hidden ${
        isVertical ? "max-w-[405px] mx-auto" : ""
      }`}
    >
      {/* Scene content */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-10" />

        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 text-center px-8 max-w-5xl mx-auto"
          >
            {scene === 0 && (
              <div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="font-mono text-xs tracking-[0.4em] text-[--negative] mb-6 uppercase"
                >
                  Breaking News
                </motion.p>
                <h1 className={`font-bold tracking-tight mb-6 ${isVertical ? "text-4xl" : "text-6xl md:text-8xl"}`}>
                  LEBRON TO PHILLY
                </h1>
                <p className={`text-[--text-muted] max-w-xl mx-auto ${isVertical ? "text-sm" : "text-lg"}`}>
                  Before he plays a single game, does the move change his place in history?
                </p>
              </div>
            )}

            {scene === 1 && (
              <div>
                <p className="font-mono text-xs tracking-[0.3em] text-[--cyan] mb-4">THE EXPERIMENT</p>
                <h2 className={`font-bold mb-4 ${isVertical ? "text-3xl" : "text-5xl"}`}>
                  I asked <span className="text-[--cyan]">100</span> simulated basketball personalities.
                </h2>
                <div className="flex flex-wrap justify-center gap-3 mt-8 max-w-xl mx-auto">
                  {["Public Figures", "Fan Archetypes", "Analysts", "Cultural Perspectives", "Adversarial Minds"].map((cat, i) => (
                    <span key={cat} className="px-3 py-1 rounded-full text-xs border border-[--border]" style={{
                      borderColor: ["hsl(185,90%,55%)", "hsl(265,85%,60%)", "hsl(42,90%,55%)", "hsl(145,70%,50%)", "hsl(0,75%,55%)"][i],
                      color: ["hsl(185,90%,55%)", "hsl(265,85%,60%)", "hsl(42,90%,55%)", "hsl(145,70%,50%)", "hsl(0,75%,55%)"][i],
                    }}>
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {scene === 2 && (
              <div>
                <p className="font-mono text-xs tracking-[0.3em] text-[--gold] mb-4">BEFORE THE NEWS</p>
                <h2 className={`font-bold mb-8 ${isVertical ? "text-2xl" : "text-4xl"}`}>
                  The Baseline
                </h2>
                <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
                  <div>
                    <p className="text-3xl font-bold font-mono text-[--gold]">{metrics.baselineAvgLebronRank.toFixed(1)}</p>
                    <p className="text-xs text-[--text-dim]">Avg LeBron Rank</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold font-mono text-[--gold]">{metrics.baselineLebronGoatProb.toFixed(1)}%</p>
                    <p className="text-xs text-[--text-dim]">GOAT Probability</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold font-mono text-[--gold]">{metrics.baselineJordanLebronSplit.michaelJordan.toFixed(0)}-{metrics.baselineJordanLebronSplit.lebronJames.toFixed(0)}</p>
                    <p className="text-xs text-[--text-dim]">Jordan-LeBron</p>
                  </div>
                </div>
                {baselineConsensus.length > 0 && (
                  <div className="mt-8">
                    <p className="text-xs text-[--text-dim] mb-2">Consensus Top 5</p>
                    <div className="flex justify-center gap-4">
                      {baselineConsensus.slice(0, 5).map((p, i) => (
                        <div key={p.player} className="text-xs">
                          <span className="text-[--gold] font-mono">{i + 1}.</span>{" "}
                          <span className="text-[--text-muted]">{p.player}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {scene === 3 && (
              <div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="w-24 h-24 rounded-full bg-[--cyan] mx-auto mb-6 flex items-center justify-center animate-shockwave"
                  style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", opacity: 0.3 }}
                />
                <p className="font-mono text-xs tracking-[0.4em] text-[--negative] mb-4 uppercase">NEWS INJECTION</p>
                <h2 className={`font-bold mb-6 ${isVertical ? "text-2xl" : "text-4xl"}`}>
                  LeBron James joins the Philadelphia 76ers
                </h2>
                <p className="text-sm text-[--text-muted] max-w-md mx-auto">
                  41 years old. 24th season. Reported $8M deal. Joel Embiid. Tyrese Maxey.
                  Jaylen Brown. VJ Edgecombe. Pursuing a fifth championship.
                </p>
              </div>
            )}

            {scene === 4 && (
              <div>
                <p className="font-mono text-xs tracking-[0.3em] text-[--violet] mb-4">REACTION STORM</p>
                <div className={`grid gap-4 ${isVertical ? "grid-cols-1" : "grid-cols-2 md:grid-cols-3"}`}>
                  {notableReactions.map((r: FullPersonaRecord & { label: string }, i: number) => (
                    <motion.div
                      key={r.persona?.slug || i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.2 }}
                      className="bg-[--bg-card] border border-[--border] rounded-lg p-3 text-left"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold">{r.persona?.displayName}</p>
                        <span className="text-[9px] text-[--text-dim] font-mono">{r.label}</span>
                      </div>
                      {r.persona?.isPublicFigure && (
                        <p className="text-[8px] text-amber-400 font-mono mb-1">AI SIMULATION</p>
                      )}
                      <p className="text-[11px] text-[--text-muted] italic">
                        &ldquo;{r.final?.initialReaction}&rdquo;
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {scene === 5 && (
              <div>
                <p className="font-mono text-xs tracking-[0.3em] text-[--gold] mb-4">JORDAN–LEBRON SWING</p>
                <h2 className={`font-bold mb-8 ${isVertical ? "text-2xl" : "text-5xl"}`}>
                  ONE HEADLINE MOVED THE GOAT VOTE BY{" "}
                  <span className="text-[--cyan]">{goatSwing}</span> POINTS
                </h2>
                <div className="grid grid-cols-2 gap-8 max-w-md mx-auto">
                  <div>
                    <p className="text-xs text-[--text-dim] mb-2">BEFORE</p>
                    <p className="text-4xl font-bold font-mono text-[--negative]">{metrics.baselineJordanLebronSplit.michaelJordan.toFixed(0)}</p>
                    <p className="text-xs text-[--text-dim]">Jordan</p>
                    <p className="text-4xl font-bold font-mono text-[--cyan] mt-2">{metrics.baselineJordanLebronSplit.lebronJames.toFixed(0)}</p>
                    <p className="text-xs text-[--text-dim]">LeBron</p>
                  </div>
                  <div>
                    <p className="text-xs text-[--text-dim] mb-2">AFTER</p>
                    <p className="text-4xl font-bold font-mono text-[--negative]">{metrics.finalJordanLebronSplit.michaelJordan.toFixed(0)}</p>
                    <p className="text-xs text-[--text-dim]">Jordan</p>
                    <p className="text-4xl font-bold font-mono text-[--cyan] mt-2">{metrics.finalJordanLebronSplit.lebronJames.toFixed(0)}</p>
                    <p className="text-xs text-[--text-dim]">LeBron</p>
                  </div>
                </div>
              </div>
            )}

            {scene === 6 && (
              <div>
                <p className="font-mono text-xs tracking-[0.3em] text-[--violet] mb-4">WHAT WOULD A TITLE MEAN?</p>
                <h2 className={`font-bold mb-8 ${isVertical ? "text-2xl" : "text-4xl"}`}>
                  Not all championships are equal
                </h2>
                <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
                  {["scenario_a", "scenario_b", "scenario_c"].map((id) => {
                    const s = metrics.scenarioMetrics[id];
                    const labels: Record<string, string> = {
                      scenario_a: "LeBron FMVP",
                      scenario_b: "Embiid FMVP",
                      scenario_c: "Teammate FMVP",
                    };
                    return (
                      <div key={id}>
                        <p className="text-xs text-[--text-dim] mb-2">{labels[id]}</p>
                        <p className="text-3xl font-bold font-mono text-[--gold]">
                          +{s?.avgLegacyDelta?.toFixed(1) || "?"}
                        </p>
                        <p className="text-[10px] text-[--text-dim]">Legacy Delta</p>
                        <p className="text-lg font-mono text-[--cyan] mt-1">
                          {s?.avgGoatProb?.toFixed(1) || "?"}%
                        </p>
                        <p className="text-[10px] text-[--text-dim]">GOAT Prob</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {scene === 7 && (
              <div>
                <p className="font-mono text-xs tracking-[0.3em] text-[--cyan] mb-4">THE CONCLUSION</p>
                <h2 className={`font-bold mb-6 ${isVertical ? "text-2xl" : "text-4xl"}`}>
                  LeBron moved from{" "}
                  <span className="text-[--gold]">{metrics.baselineLebronGoatProb.toFixed(1)}%</span>
                  {" "}to{" "}
                  <span className="text-[--cyan]">{metrics.finalLebronGoatProb.toFixed(1)}%</span>
                  {" "}in the simulated GOAT vote before playing a possession.
                </h2>
                <p className="text-sm text-[--text-muted] max-w-md mx-auto mb-8">
                  {metrics.lebronGoatProbSwing > 0
                    ? "Legacy is not only what happened. It is also what people believe is about to happen."
                    : "The simulated perspectives suggest that joining Philadelphia, by itself, did not clearly strengthen LeBron's case — outcomes still need to happen."}
                </p>
                <Link
                  href="/network"
                  className="inline-flex items-center gap-2 px-6 py-2 text-sm font-medium text-[--cyan] border border-[--cyan]/30 rounded hover:bg-[--cyan-glow] transition-colors"
                >
                  Explore all 100 reactions →
                </Link>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      {!controlsHidden && (
        <div className="shrink-0 border-t border-[--border] bg-[--bg-light] px-4 py-3">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setScene(Math.max(0, scene - 1))}
                disabled={scene === 0}
                className="p-1.5 rounded hover:bg-[--bg-card] disabled:opacity-30 text-[--text-muted]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setAutoplay(!autoplay)}
                className="p-1.5 rounded hover:bg-[--bg-card] text-[--text-muted]"
              >
                {autoplay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setScene(Math.min(TOTAL_SCENES - 1, scene + 1))}
                disabled={scene === TOTAL_SCENES - 1}
                className="p-1.5 rounded hover:bg-[--bg-card] disabled:opacity-30 text-[--text-muted]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Progress dots */}
            <div className="flex gap-1.5">
              {Array.from({ length: TOTAL_SCENES }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setScene(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === scene ? "bg-[--cyan]" : i < scene ? "bg-[--text-dim]" : "bg-[--border]"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[--text-dim] font-mono">
                {scene + 1}/{TOTAL_SCENES}
              </span>
              <button
                onClick={() => setControlsHidden(true)}
                className="p-1.5 rounded hover:bg-[--bg-card] text-[--text-muted]"
                title="Hide controls (H)"
              >
                <EyeOff className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => document.documentElement.requestFullscreen?.()}
                className="p-1.5 rounded hover:bg-[--bg-card] text-[--text-muted]"
                title="Fullscreen (F)"
              >
                <Maximize className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getTopFiveConsensus(responses: FullPersonaRecord[], phase: "baseline" | "final") {
  const counts: Record<string, number> = {};
  responses.forEach((r) => {
    const topFive = phase === "baseline" ? r.baseline.topFive : r.final.finalTopFive;
    topFive.forEach((p) => {
      counts[p.player] = (counts[p.player] || 0) + (6 - p.rank);
    });
  });
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .map(([player, score]) => ({ player, score }));
}
