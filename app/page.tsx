import Link from "next/link";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { MetricCard } from "@/components/ui/MetricCard";
import { SimulationBadge } from "@/components/ui/SimulationBadge";
import { PersonaAvatar } from "@/components/ui/PersonaAvatar";
import { loadMetrics, loadResponses } from "@/lib/experiment/data";
import { LandingHero } from "@/components/landing/LandingHero";

const PREVIEW_SLUGS = [
  "stephen-a-smith",
  "shannon-sharpe",
  "skip-bayless",
  "kevin-durant",
  "stephen-curry",
  "nba-historian",
  "philly-lifelong-optimist",
  "bulls-jordan-purist",
  "strict-bayesian-updater",
  "recency-biased-social-media-fan",
];

export default function HomePage() {
  const metrics = loadMetrics();
  const responses = loadResponses();
  const previewPersonas = responses.filter((r) =>
    PREVIEW_SLUGS.includes(r.persona.slug)
  );

  return (
    <>
      <Navigation />
      <main className="flex-1 bg-noise">
        <LandingHero metrics={metrics} />

        {/* Key Metrics */}
        <section className="max-w-7xl mx-auto px-4 py-16 -mt-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <MetricCard
              label="Top 5 Changed"
              value={`${metrics.topFiveChangedPct.toFixed(0)}%`}
              subtitle="of 100 agents"
              color="cyan"
            />
            <MetricCard
              label="LeBron GOAT Swing"
              value={`${metrics.lebronGoatProbSwing > 0 ? "+" : ""}${metrics.lebronGoatProbSwing.toFixed(1)}%`}
              color={metrics.lebronGoatProbSwing > 0 ? "positive" : "negative"}
            />
            <MetricCard
              label="Avg Title Probability"
              value={`${metrics.avgPhillyTitleProb.toFixed(0)}%`}
              color="gold"
            />
            <MetricCard
              label="Avg Legacy Delta"
              value={metrics.avgLegacyDelta > 0 ? `+${metrics.avgLegacyDelta.toFixed(1)}` : metrics.avgLegacyDelta.toFixed(1)}
              color={metrics.avgLegacyDelta > 0 ? "positive" : "negative"}
            />
            <MetricCard
              label="Control-Adjusted Effect"
              value={`${metrics.controlAdjustedEffect.goatProbability > 0 ? "+" : ""}${metrics.controlAdjustedEffect.goatProbability.toFixed(1)}`}
              subtitle="GOAT prob after removing drift"
              color="violet"
            />
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-4xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-8 text-center">
            Three-Stage Experiment
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Before",
                desc: "All 100 personas rank the greatest NBA players ever, rate LeBron's legacy, and allocate GOAT probabilities — with no knowledge of the signing.",
              },
              {
                step: "02",
                title: "The News",
                desc: "60 agents see the real headline. 20 see an anonymized version without names. 20 control agents see nothing and answer again.",
              },
              {
                step: "03",
                title: "After",
                desc: "Everyone learns the full news. Final rankings, GOAT probabilities, legacy verdicts, and six Philadelphia outcome scenarios are collected.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-[--bg-card] border border-[--border] rounded-lg p-6"
              >
                <span className="font-mono text-4xl font-bold text-[--cyan] opacity-40">
                  {s.step}
                </span>
                <h3 className="text-lg font-semibold mt-2 mb-2">{s.title}</h3>
                <p className="text-sm text-[--text-muted] leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Personality Preview */}
        <section className="max-w-7xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold mb-2">Meet the Swarm</h2>
          <p className="text-[--text-muted] text-sm mb-8">
            A selection from the 100 simulated basketball perspectives.
          </p>
          <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 snap-x snap-mandatory">
            {previewPersonas.map((r) => (
              <Link
                key={r.persona.slug}
                href={`/personas/${r.persona.slug}`}
                className="snap-start shrink-0 w-64 bg-[--bg-card] border border-[--border] rounded-lg p-4 hover:border-[--border-light] transition-colors group"
              >
                <div className="flex items-start gap-3 mb-3">
                  <PersonaAvatar
                    seed={r.persona.avatarSeed}
                    name={r.persona.displayName}
                    category={r.persona.category}
                    size="sm"
                    movement={r.final.lebronMovement}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate group-hover:text-[--cyan] transition-colors">
                      {r.persona.displayName}
                    </p>
                    {r.persona.isPublicFigure && (
                      <SimulationBadge compact />
                    )}
                  </div>
                </div>
                <p className="text-xs text-[--text-muted] line-clamp-2 mb-3">
                  {r.final.initialReaction}
                </p>
                <div className="flex justify-between text-[10px] font-mono text-[--text-dim]">
                  <span>Rank: {r.baseline.lebronAllTimeRank}&rarr;{r.final.finalLebronRank}</span>
                  <span
                    className={
                      r.final.legacyDelta > 0
                        ? "text-[--positive]"
                        : r.final.legacyDelta < 0
                        ? "text-[--negative]"
                        : ""
                    }
                  >
                    Legacy: {r.final.legacyDelta > 0 ? "+" : ""}
                    {r.final.legacyDelta}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
