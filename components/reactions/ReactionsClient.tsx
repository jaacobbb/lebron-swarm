"use client";

import { useState, useMemo } from "react";
import { MetricCard } from "@/components/ui/MetricCard";
import { SimulationBadge } from "@/components/ui/SimulationBadge";
import { PersonaAvatar } from "@/components/ui/PersonaAvatar";
import { CATEGORY_LABELS } from "@/lib/constants/colors";
import { formatDelta } from "@/lib/formatting";
import type { AggregatedMetrics } from "@/lib/experiment/schemas";
import type { FullPersonaRecord } from "@/lib/experiment/data";
import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, CartesianGrid, Cell,
  PieChart, Pie,
} from "recharts";

interface Props {
  metrics: AggregatedMetrics;
  responses: FullPersonaRecord[];
}

type SortKey = "legacyDelta" | "signingGrade" | "phillyTitleProbability" | "rankChange" | "confidence";

export function ReactionsClient({ metrics, responses }: Props) {
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("legacyDelta");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    let data = responses;
    if (categoryFilter) {
      data = data.filter((r) => r.persona.category === categoryFilter);
    }
    return data.sort((a, b) => {
      let aVal: number, bVal: number;
      switch (sortBy) {
        case "legacyDelta": aVal = a.final.legacyDelta; bVal = b.final.legacyDelta; break;
        case "signingGrade": aVal = a.final.signingGrade; bVal = b.final.signingGrade; break;
        case "phillyTitleProbability": aVal = a.final.phillyTitleProbability; bVal = b.final.phillyTitleProbability; break;
        case "rankChange": aVal = a.final.finalLebronRank - a.baseline.lebronAllTimeRank; bVal = b.final.finalLebronRank - b.baseline.lebronAllTimeRank; break;
        case "confidence": aVal = a.final.confidence; bVal = b.final.confidence; break;
        default: aVal = 0; bVal = 0;
      }
      return sortDir === "desc" ? bVal - aVal : aVal - bVal;
    });
  }, [responses, categoryFilter, sortBy, sortDir]);

  // Chart data
  const scatterData = responses.map((r) => ({
    name: r.persona.displayName,
    baselineGoat: r.baseline.goatProbabilities.lebronJames,
    finalGoat: r.final.finalGoatProbabilities.lebronJames,
    category: r.persona.category,
  }));

  const jordanLebronData = [
    { name: "Before", Jordan: metrics.baselineJordanLebronSplit.michaelJordan, LeBron: metrics.baselineJordanLebronSplit.lebronJames },
    { name: "After", Jordan: metrics.finalJordanLebronSplit.michaelJordan, LeBron: metrics.finalJordanLebronSplit.lebronJames },
  ];

  const legacySplitData = [
    { name: "Helps", value: metrics.legacyHelpsPct, color: "hsl(145, 70%, 50%)" },
    { name: "Hurts", value: metrics.legacyHurtsPct, color: "hsl(0, 75%, 55%)" },
    { name: "No Change", value: metrics.legacyNoChangePct, color: "hsl(220, 15%, 50%)" },
  ];

  // Signing grade distribution
  const gradeDistribution = useMemo(() => {
    const bins: Record<string, number> = {};
    for (let i = 0; i <= 90; i += 10) {
      bins[`${i}-${i + 9}`] = 0;
    }
    responses.forEach((r) => {
      const bin = Math.floor(r.final.signingGrade / 10) * 10;
      const key = `${bin}-${bin + 9}`;
      bins[key] = (bins[key] || 0) + 1;
    });
    return Object.entries(bins).map(([range, count]) => ({ range, count }));
  }, [responses]);

  // Scenario comparison
  const scenarioLabels: Record<string, string> = {
    scenario_a: "LeBron FMVP",
    scenario_b: "Embiid FMVP",
    scenario_c: "Teammate FMVP",
    scenario_d: "Finals Loss",
    scenario_e: "Early Exit",
    scenario_f: "Injury",
  };
  const scenarioChartData = Object.entries(metrics.scenarioMetrics).map(([id, data]) => ({
    scenario: scenarioLabels[id] || id,
    avgRank: data.avgLebronRank,
    avgGoatProb: data.avgGoatProb,
    avgLegacyDelta: data.avgLegacyDelta,
  }));

  // Top 5 consensus
  const topFiveConsensus = useMemo(() => {
    const baselineCounts: Record<string, number> = {};
    const finalCounts: Record<string, number> = {};
    responses.forEach((r) => {
      r.baseline.topFive.forEach((p) => {
        baselineCounts[p.player] = (baselineCounts[p.player] || 0) + 1;
      });
      r.final.finalTopFive.forEach((p) => {
        finalCounts[p.player] = (finalCounts[p.player] || 0) + 1;
      });
    });
    const allPlayers = new Set([...Object.keys(baselineCounts), ...Object.keys(finalCounts)]);
    return Array.from(allPlayers)
      .map((player) => ({
        player,
        baseline: baselineCounts[player] || 0,
        final: finalCounts[player] || 0,
        delta: (finalCounts[player] || 0) - (baselineCounts[player] || 0),
      }))
      .sort((a, b) => b.final - a.final)
      .slice(0, 10);
  }, [responses]);

  // Blind identity effect
  const blindedResponses = responses.filter((r) => r.persona.experimentGroup === "blinded_news");
  const _controlResponses = responses.filter((r) => r.persona.experimentGroup === "control");

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Reactions Dashboard</h1>
        <p className="text-sm text-[--text-muted]">
          Generated July 24, 2026 · {metrics.totalAgents} agents completed
        </p>
        <p className="text-[10px] text-[--text-dim] mt-1 italic">
          All responses are AI-generated simulations, not authentic opinions.
        </p>
      </div>

      {/* Hero Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-12">
        <MetricCard label="Top 5 Changed" value={`${metrics.topFiveChangedPct.toFixed(0)}%`} color="cyan" />
        <MetricCard label="LeBron Rank Δ" value={formatDelta(metrics.avgLebronRankDelta)} color={metrics.avgLebronRankDelta < 0 ? "positive" : "negative"} />
        <MetricCard label="GOAT Prob Swing" value={`${metrics.lebronGoatProbSwing > 0 ? "+" : ""}${metrics.lebronGoatProbSwing.toFixed(1)}%`} color={metrics.lebronGoatProbSwing > 0 ? "positive" : "negative"} />
        <MetricCard label="J-L Swing" value={`${formatDelta(metrics.finalJordanLebronSplit.lebronJames - metrics.baselineJordanLebronSplit.lebronJames)}`} color="gold" />
        <MetricCard label="Title Prob" value={`${metrics.avgPhillyTitleProb.toFixed(0)}%`} color="violet" />
        <MetricCard label="Legacy Delta" value={formatDelta(metrics.avgLegacyDelta)} color={metrics.avgLegacyDelta > 0 ? "positive" : "negative"} />
        <MetricCard label="Ctrl-Adjusted" value={formatDelta(metrics.controlAdjustedEffect.goatProbability)} subtitle="Narrative effect" color="cyan" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
        {/* Jordan-LeBron Swing */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-4">Jordan–LeBron Forced Split</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={jordanLebronData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 18%)" />
              <XAxis dataKey="name" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 11 }} />
              <YAxis tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 25%, 12%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(220, 20%, 92%)" }} />
              <Bar dataKey="Jordan" fill="hsl(0, 75%, 55%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="LeBron" fill="hsl(185, 90%, 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* GOAT Probability Scatter */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-4">Agent Movement: LeBron GOAT Probability</h3>
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 18%)" />
              <XAxis dataKey="baselineGoat" name="Baseline" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} label={{ value: "Baseline %", position: "bottom", fill: "hsl(220, 15%, 55%)", fontSize: 10 }} />
              <YAxis dataKey="finalGoat" name="Final" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} label={{ value: "Final %", angle: -90, position: "left", fill: "hsl(220, 15%, 55%)", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 25%, 12%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(220, 20%, 92%)", fontSize: 11 }} />
              <Scatter data={scatterData} fill="hsl(185, 90%, 55%)">
                {scatterData.map((_, i) => (
                  <Cell key={i} fill={scatterData[i].finalGoat > scatterData[i].baselineGoat ? "hsl(145, 70%, 50%)" : scatterData[i].finalGoat < scatterData[i].baselineGoat ? "hsl(0, 75%, 55%)" : "hsl(220, 15%, 50%)"} opacity={0.7} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <p className="text-[9px] text-[--text-dim] mt-1">Points above the diagonal = LeBron gained GOAT probability</p>
        </div>

        {/* Top 5 Consensus */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-4">Top 5 Consensus: Before vs After</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topFiveConsensus} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 18%)" />
              <XAxis type="number" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} />
              <YAxis dataKey="player" type="category" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} width={120} />
              <Tooltip contentStyle={{ background: "hsl(222, 25%, 12%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(220, 20%, 92%)" }} />
              <Bar dataKey="baseline" fill="hsl(42, 90%, 55%)" opacity={0.6} name="Before" radius={[0, 4, 4, 0]} />
              <Bar dataKey="final" fill="hsl(185, 90%, 55%)" name="After" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Legacy Split */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-4">Legacy Verdict: Helps / Hurts / No Change</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={legacySplitData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name} ${value.toFixed(0)}%`}>
                  {legacySplitData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(222, 25%, 12%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(220, 20%, 92%)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signing Grade Distribution */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-4">Signing Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gradeDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 18%)" />
              <XAxis dataKey="range" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} />
              <YAxis tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 25%, 12%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(220, 20%, 92%)" }} />
              <Bar dataKey="count" fill="hsl(265, 85%, 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Scenario Comparison */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-4">What Would a Title Mean? Scenario Comparison</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scenarioChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 18%)" />
              <XAxis dataKey="scenario" tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 9 }} />
              <YAxis tick={{ fill: "hsl(220, 15%, 55%)", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 25%, 12%)", border: "1px solid hsl(222, 20%, 18%)", borderRadius: 8, color: "hsl(220, 20%, 92%)" }} />
              <Bar dataKey="avgLegacyDelta" fill="hsl(42, 90%, 55%)" name="Avg Legacy Delta" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Blind Identity Effect */}
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4 col-span-1 lg:col-span-2">
          <h3 className="text-sm font-semibold mb-4">LeBron Identity Effect (Blinded Group)</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-[10px] text-[--text-dim] font-mono mb-1">Signing Grade Δ</p>
              <p className={`text-2xl font-bold font-mono ${metrics.blindIdentityEffect.signingGradeDelta > 0 ? "text-[--positive]" : "text-[--negative]"}`}>
                {formatDelta(metrics.blindIdentityEffect.signingGradeDelta)}
              </p>
              <p className="text-[9px] text-[--text-dim]">Named vs Anonymous</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-[--text-dim] font-mono mb-1">Title Prob Δ</p>
              <p className={`text-2xl font-bold font-mono ${metrics.blindIdentityEffect.titleProbabilityDelta > 0 ? "text-[--positive]" : "text-[--negative]"}`}>
                {formatDelta(metrics.blindIdentityEffect.titleProbabilityDelta)}
              </p>
              <p className="text-[9px] text-[--text-dim]">Named vs Anonymous</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-[--text-dim] font-mono mb-1">Legacy Delta Δ</p>
              <p className={`text-2xl font-bold font-mono ${metrics.blindIdentityEffect.legacyDeltaDelta > 0 ? "text-[--positive]" : "text-[--negative]"}`}>
                {formatDelta(metrics.blindIdentityEffect.legacyDeltaDelta)}
              </p>
              <p className="text-[9px] text-[--text-dim]">Named vs Anonymous</p>
            </div>
          </div>
          <p className="text-[10px] text-[--text-dim] mt-4">
            Comparing the same {blindedResponses.length} agents&apos; anonymous evaluations with their named evaluations after identity reveal.
          </p>
        </div>
      </div>

      {/* Reaction Explorer */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Reaction Explorer</h2>
          <div className="flex gap-2">
            <select
              value={categoryFilter || ""}
              onChange={(e) => setCategoryFilter(e.target.value || null)}
              className="bg-[--bg-card] border border-[--border] rounded px-2 py-1 text-xs text-[--text]"
            >
              <option value="">All Categories</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="bg-[--bg-card] border border-[--border] rounded px-2 py-1 text-xs text-[--text]"
            >
              <option value="legacyDelta">Legacy Delta</option>
              <option value="signingGrade">Signing Grade</option>
              <option value="phillyTitleProbability">Title Probability</option>
              <option value="rankChange">Rank Change</option>
              <option value="confidence">Confidence</option>
            </select>
            <button
              onClick={() => setSortDir(sortDir === "desc" ? "asc" : "desc")}
              className="bg-[--bg-card] border border-[--border] rounded px-2 py-1 text-xs text-[--text-muted]"
            >
              {sortDir === "desc" ? "↓" : "↑"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.slice(0, 30).map((r) => (
            <Link
              key={r.persona.slug}
              href={`/personas/${r.persona.slug}`}
              className="bg-[--bg-card] border border-[--border] rounded-lg p-4 hover:border-[--border-light] transition-colors group"
            >
              <div className="flex items-start gap-3 mb-2">
                <PersonaAvatar
                  seed={r.persona.avatarSeed}
                  name={r.persona.displayName}
                  category={r.persona.category}
                  size="sm"
                  movement={r.final.lebronMovement}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate group-hover:text-[--cyan]">
                    {r.persona.displayName}
                  </p>
                  <p className="text-[10px] text-[--text-dim]">
                    {CATEGORY_LABELS[r.persona.category]}
                  </p>
                </div>
                {r.persona.isPublicFigure && <SimulationBadge compact />}
              </div>
              <p className="text-xs text-[--text-muted] italic mb-2 line-clamp-2">
                &ldquo;{r.final.initialReaction}&rdquo;
              </p>
              <p className="text-[11px] text-[--text-muted] mb-3 line-clamp-2">
                {r.final.consideredReaction}
              </p>
              <div className="grid grid-cols-4 gap-2 text-[10px] font-mono">
                <div>
                  <p className="text-[--text-dim]">Rank</p>
                  <p>{r.baseline.lebronAllTimeRank}→{r.final.finalLebronRank}</p>
                </div>
                <div>
                  <p className="text-[--text-dim]">Grade</p>
                  <p>{r.final.signingGrade}</p>
                </div>
                <div>
                  <p className="text-[--text-dim]">Title%</p>
                  <p>{r.final.phillyTitleProbability}%</p>
                </div>
                <div>
                  <p className="text-[--text-dim]">Legacy</p>
                  <p className={r.final.legacyDelta > 0 ? "text-[--positive]" : r.final.legacyDelta < 0 ? "text-[--negative]" : ""}>
                    {r.final.legacyDelta > 0 ? "+" : ""}{r.final.legacyDelta}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length > 30 && (
          <p className="text-center text-xs text-[--text-dim] mt-4">
            Showing 30 of {filtered.length} · Filter or sort to find specific reactions
          </p>
        )}
      </div>
    </div>
  );
}
