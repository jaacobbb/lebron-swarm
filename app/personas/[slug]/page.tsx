import { loadPersonaBySlug, getAllSlugs } from "@/lib/experiment/data";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { PersonaAvatar } from "@/components/ui/PersonaAvatar";
import { SimulationBadge } from "@/components/ui/SimulationBadge";
import { CATEGORY_LABELS, GROUP_LABELS } from "@/lib/constants/colors";
import { formatDelta } from "@/lib/formatting";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Network } from "lucide-react";
import type { Metadata } from "next";

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = loadPersonaBySlug(slug);
  if (!record) return { title: "Not Found" };
  return {
    title: `${record.persona.displayName} — LEGACY//SHIFT`,
    description: `${record.persona.shortDescription}. View their full GOAT analysis and reaction to LeBron joining the 76ers.`,
  };
}

export default async function PersonaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = loadPersonaBySlug(slug);
  if (!record) notFound();

  const { persona, baseline, final, scenarios } = record;

  const scenarioLabels: Record<string, string> = {
    scenario_a: "Championship + LeBron FMVP",
    scenario_b: "Championship + Embiid FMVP",
    scenario_c: "Championship + Teammate FMVP",
    scenario_d: "Finals Loss, Strong LeBron",
    scenario_e: "Healthy Early Exit",
    scenario_f: "Injury-Limited Season",
  };

  return (
    <>
      <Navigation />
      <main className="flex-1 pt-14 max-w-4xl mx-auto px-4 py-8">
        {/* Back link */}
        <Link
          href="/reactions"
          className="inline-flex items-center gap-1 text-xs text-[--text-muted] hover:text-[--cyan] mb-6"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Reactions
        </Link>

        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          <PersonaAvatar
            seed={persona.avatarSeed}
            name={persona.displayName}
            category={persona.category}
            size="lg"
            movement={final.lebronMovement}
          />
          <div>
            <h1 className="text-2xl font-bold">{persona.displayName}</h1>
            <p className="text-sm text-[--text-muted]">
              {CATEGORY_LABELS[persona.category]} · {GROUP_LABELS[persona.experimentGroup]}
            </p>
            <p className="text-xs text-[--text-dim] mt-1">
              {persona.shortDescription}
            </p>
            <Link
              href={`/network?selected=${persona.slug}`}
              className="inline-flex items-center gap-1 text-[10px] text-[--cyan] mt-2 hover:underline"
            >
              <Network className="w-3 h-3" /> View in network
            </Link>
          </div>
        </div>

        {persona.isPublicFigure && <SimulationBadge className="mb-6" />}

        {/* Reactions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              Initial Reaction
            </p>
            <p className="text-sm italic text-[--text-muted]">
              &ldquo;{final.initialReaction}&rdquo;
            </p>
          </div>
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              Considered Analysis
            </p>
            <p className="text-sm text-[--text-muted]">
              {final.consideredReaction}
            </p>
          </div>
        </div>

        {/* Before/After Comparison */}
        <h2 className="text-lg font-semibold mb-4">Before → After</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <ComparisonCard label="LeBron Rank" before={`#${baseline.lebronAllTimeRank}`} after={`#${final.finalLebronRank}`} />
          <ComparisonCard label="Career Score" before={`${baseline.lebronCareerScore}`} after={`${final.finalCareerScore}`} />
          <ComparisonCard label="LeBron GOAT %" before={`${baseline.goatProbabilities.lebronJames}%`} after={`${final.finalGoatProbabilities.lebronJames}%`} />
          <ComparisonCard label="Jordan GOAT %" before={`${baseline.goatProbabilities.michaelJordan}%`} after={`${final.finalGoatProbabilities.michaelJordan}%`} />
        </div>

        {/* Top 5 Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-3">
              Baseline Top 5
            </p>
            {baseline.topFive.map((p) => (
              <div key={p.rank} className="flex gap-2 mb-1.5 text-sm">
                <span className="text-[--gold] font-mono w-5">{p.rank}.</span>
                <span className="font-medium">{p.player}</span>
                <span className="text-xs text-[--text-dim] ml-auto">{p.reason}</span>
              </div>
            ))}
          </div>
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-3">
              Final Top 5
            </p>
            {final.finalTopFive.map((p) => (
              <div key={p.rank} className="flex gap-2 mb-1.5 text-sm">
                <span className="text-[--cyan] font-mono w-5">{p.rank}.</span>
                <span className="font-medium">{p.player}</span>
                <span className="text-xs text-[--text-dim] ml-auto">{p.reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <h2 className="text-lg font-semibold mb-4">Signing Evaluation</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          {[
            { label: "Signing Grade", value: `${final.signingGrade}/100` },
            { label: "Title Probability", value: `${final.phillyTitleProbability}%` },
            { label: "Legacy Delta", value: formatDelta(final.legacyDelta) },
            { label: "Jordan-LeBron", value: `${final.jordanLebronSplit.michaelJordan}-${final.jordanLebronSplit.lebronJames}` },
            { label: "Confidence", value: `${final.confidence}%` },
          ].map((m) => (
            <div key={m.label} className="bg-[--bg-card] border border-[--border] rounded-lg p-3">
              <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-1">{m.label}</p>
              <p className="text-xl font-bold font-mono">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Fit scores */}
        <div className="grid grid-cols-5 gap-3 mb-8">
          {[
            { label: "Offensive Fit", value: final.fitScores.offensiveFit },
            { label: "Defensive Fit", value: final.fitScores.defensiveFit },
            { label: "Leadership", value: final.fitScores.leadershipValue },
            { label: "Durability", value: final.fitScores.durabilityConfidence },
            { label: "Chemistry", value: final.fitScores.chemistryConfidence },
          ].map((m) => (
            <div key={m.label} className="bg-[--bg-card] border border-[--border] rounded-lg p-3">
              <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-1">{m.label}</p>
              <div className="w-full h-1.5 bg-[--border] rounded-full overflow-hidden">
                <div className="h-full bg-[--cyan] rounded-full" style={{ width: `${m.value}%` }} />
              </div>
              <p className="text-xs font-mono mt-1">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Legacy analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">Move Perception</p>
            <p className="text-sm font-medium mb-1">{final.movePerception.replace(/_/g, " ")}</p>
            <p className="text-xs text-[--text-muted]">{final.movePerceptionExplanation}</p>
          </div>
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">Blame Prediction (if failure)</p>
            <p className="text-sm font-medium">{final.blameTarget.replace(/_/g, " ")}</p>
            <p className="text-xs text-[--text-dim] mt-1">
              Substance: {final.substanceNarrativeSplit.basketballSubstance}% · Narrative: {final.substanceNarrativeSplit.narrativeEmotional}%
            </p>
          </div>
        </div>

        {/* Scenarios */}
        <h2 className="text-lg font-semibold mb-4">Philadelphia Outcome Scenarios</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
          {scenarios.map((s) => (
            <div key={s.scenarioId} className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
              <p className="text-[10px] font-mono text-[--text-dim] mb-1">{scenarioLabels[s.scenarioId]}</p>
              <div className="grid grid-cols-3 gap-2 mb-2">
                <div>
                  <p className="text-xs text-[--text-dim]">Rank</p>
                  <p className="font-mono font-bold">#{s.projectedLebronRank}</p>
                </div>
                <div>
                  <p className="text-xs text-[--text-dim]">GOAT%</p>
                  <p className="font-mono font-bold">{s.lebronGoatProbability}%</p>
                </div>
                <div>
                  <p className="text-xs text-[--text-dim]">Legacy</p>
                  <p className={`font-mono font-bold ${s.legacyDelta > 0 ? "text-[--positive]" : s.legacyDelta < 0 ? "text-[--negative]" : ""}`}>
                    {s.legacyDelta > 0 ? "+" : ""}{s.legacyDelta}
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-[--text-muted]">{s.explanation}</p>
            </div>
          ))}
        </div>

        {/* Persona Details */}
        <h2 className="text-lg font-semibold mb-4">Persona Profile</h2>
        <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {[
              { label: "Basketball Knowledge", value: persona.basketballKnowledge },
              { label: "Emotionality", value: persona.emotionality },
              { label: "Contrarianism", value: persona.contrarianism },
              { label: "Recency Sensitivity", value: persona.recencySensitivity },
              { label: "LeBron Prior", value: persona.lebronPrior, range: [-100, 100] },
              { label: "Jordan Prior", value: persona.jordanPrior, range: [-100, 100] },
              { label: "Ring Emphasis", value: persona.ringEmphasis },
              { label: "Analytics Emphasis", value: persona.analyticsEmphasis },
            ].map((m) => (
              <div key={m.label}>
                <p className="text-[9px] text-[--text-dim] font-mono">{m.label}</p>
                <p className="text-sm font-mono">{m.value}</p>
              </div>
            ))}
          </div>
          <div className="mb-3">
            <p className="text-[9px] text-[--text-dim] font-mono mb-1">Core Principles</p>
            <ul className="text-xs text-[--text-muted] space-y-0.5">
              {persona.coreEvaluationPrinciples.map((p, i) => (
                <li key={i}>• {p}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[9px] text-[--text-dim] font-mono mb-1">Likely Blind Spots</p>
            <ul className="text-xs text-[--text-muted] space-y-0.5">
              {persona.likelyBlindSpots.map((p, i) => (
                <li key={i}>• {p}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Arguments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--positive] font-mono mb-2">Strongest Case FOR LeBron</p>
            <p className="text-sm text-[--text-muted]">{baseline.strongestCaseFor}</p>
          </div>
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <p className="text-[9px] uppercase tracking-wider text-[--negative] font-mono mb-2">Strongest Case AGAINST LeBron</p>
            <p className="text-sm text-[--text-muted]">{baseline.strongestCaseAgainst}</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function ComparisonCard({ label, before, after }: { label: string; before: string; after: string }) {
  return (
    <div className="bg-[--bg-card] border border-[--border] rounded-lg p-3">
      <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">{label}</p>
      <div className="flex items-center gap-2">
        <span className="text-sm font-mono text-[--gold]">{before}</span>
        <span className="text-[--text-dim]">→</span>
        <span className="text-sm font-mono text-[--cyan]">{after}</span>
      </div>
    </div>
  );
}
