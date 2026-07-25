import { loadMetrics } from "@/lib/experiment/data";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { EVENT_CONTEXT } from "@/data/definitions/news-context";
import { Download } from "lucide-react";

export const metadata = {
  title: "Methodology — LEGACY//SHIFT",
  description: "Methodology, limitations, and disclosures for the LEGACY//SHIFT experiment.",
};

export default function MethodologyPage() {
  const metrics = loadMetrics();

  return (
    <>
      <Navigation />
      <main className="flex-1 pt-14 max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-2">Methodology & Disclosures</h1>
        <p className="text-sm text-[--text-muted] mb-8">
          Complete transparency about how this experiment was designed, generated, and analyzed.
        </p>

        {/* Primary Disclosure */}
        <div id="disclosure" className="bg-amber-500/5 border border-amber-500/15 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-amber-400 mb-3">Important Disclosure</h2>
          <p className="text-sm text-[--text-muted] leading-relaxed mb-3">
            {EVENT_CONTEXT.experimentDisclaimer}
          </p>
          <p className="text-sm text-[--text-muted] leading-relaxed">
            {EVENT_CONTEXT.simulationDisclaimer}
          </p>
        </div>

        {/* What was simulated */}
        <Section title="What Was Simulated">
          <p>100 AI-generated persona perspectives were asked to evaluate LeBron James&apos;s historical standing, the GOAT debate, and six hypothetical Philadelphia outcome scenarios.</p>
          <p>Each persona was given specific priors, evaluation frameworks, and biases to create varied but coherent responses across a three-phase experiment.</p>
        </Section>

        <Section title="What Was NOT Simulated">
          <ul className="list-disc list-inside space-y-1">
            <li>Actual human opinions or survey responses</li>
            <li>Authentic statements from named public figures</li>
            <li>Scientific polling of basketball fans</li>
            <li>Predictions of real-world public opinion shifts</li>
            <li>Private beliefs of any named individual</li>
          </ul>
        </Section>

        <Section title="Public-Persona Outputs">
          <p>Twenty personas are inspired by recognizable public basketball personalities. Their generated responses:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Reflect broad, publicly associated viewpoints — not private opinions</li>
            <li>Use stylistic archetypes rather than exact impersonation</li>
            <li>Avoid signature verbal tics or catchphrases</li>
            <li>Are clearly labeled as AI-generated simulations throughout the interface</li>
            <li>Do not fabricate first-person real-life experiences</li>
          </ul>
        </Section>

        <Section title="Experimental Design">
          <h3 className="font-semibold mb-2">Phase A: Baseline (July 23, 2026)</h3>
          <p>All 100 agents answered questions about the GOAT debate, historical rankings, and LeBron&apos;s career with an epistemic cutoff before the Philadelphia signing. They were explicitly instructed not to mention or anticipate any signing.</p>

          <h3 className="font-semibold mb-2 mt-4">Phase B: Intermediate Condition</h3>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Named-News Group (60 agents):</strong> Received the full LeBron-to-Philadelphia news with complete context</li>
            <li><strong>Blinded-News Group (20 agents):</strong> Received an anonymized description without naming LeBron or Philadelphia, then revealed identities in Phase C</li>
            <li><strong>Control Group (20 agents):</strong> Received no news and answered baseline questions again with varied wording to measure test-retest instability</li>
          </ul>

          <h3 className="font-semibold mb-2 mt-4">Phase C: Universal Reveal</h3>
          <p>All 100 agents received the complete news and provided final reactions, updated rankings, signing evaluations, and scenario responses.</p>

          <h3 className="font-semibold mb-2 mt-4">Group Assignment</h3>
          <p>Deterministic assignment using persona ID modulo 5: IDs with mod 1, 2, or 3 → named-news; mod 4 → blinded; mod 0 → control. This creates a 60/20/20 split distributed across all persona categories.</p>
        </Section>

        <Section title="Control-Adjusted Narrative Effect">
          <p>The control-adjusted effect measures how much of the observed shift is attributable to the news versus ordinary model inconsistency when re-asked the same questions.</p>
          <p className="font-mono text-sm mt-2">
            Control-adjusted effect = Named-news immediate shift − Control-group repeated-baseline drift
          </p>
          <div className="bg-[--bg-card] border border-[--border] rounded p-3 mt-3">
            <p className="text-xs text-[--text-dim]">Computed values:</p>
            <ul className="text-xs space-y-1 mt-1">
              <li>LeBron Rank: {metrics.controlAdjustedEffect.lebronRank.toFixed(2)}</li>
              <li>GOAT Probability: {metrics.controlAdjustedEffect.goatProbability.toFixed(2)}</li>
              <li>Top-Five Position Score: {metrics.controlAdjustedEffect.topFivePositionScore.toFixed(2)}</li>
            </ul>
          </div>
        </Section>

        <Section title="Blinded Identity Effect">
          <p>Compares the same 20 agents&apos; evaluations when they did not know the player&apos;s identity versus after reveal. This measures how much &ldquo;LeBron&rdquo; as a name and identity shifts evaluation independent of the basketball facts.</p>
          <div className="bg-[--bg-card] border border-[--border] rounded p-3 mt-3">
            <ul className="text-xs space-y-1">
              <li>Signing Grade Δ: {metrics.blindIdentityEffect.signingGradeDelta.toFixed(2)}</li>
              <li>Title Probability Δ: {metrics.blindIdentityEffect.titleProbabilityDelta.toFixed(2)}</li>
              <li>Legacy Delta Δ: {metrics.blindIdentityEffect.legacyDeltaDelta.toFixed(2)}</li>
            </ul>
          </div>
        </Section>

        <Section title="Limitations">
          <div className="bg-[--bg-card] border border-[--border] rounded-lg p-4">
            <ul className="space-y-2 text-sm">
              <li><strong>LLM agents are not representative polling samples.</strong> They reflect model-mediated narrative behavior, not objective public opinion.</li>
              <li><strong>Repeated model calls can drift.</strong> The control group helps quantify but cannot eliminate this.</li>
              <li><strong>This does not predict what real people would say.</strong> Public-figure simulations use broad archetypes, not authentic private beliefs.</li>
              <li><strong>The experiment measures narrative susceptibility.</strong> It reveals how much simulated perspectives shift based on expectations rather than completed outcomes.</li>
              <li><strong>Model-specific behavior.</strong> Different AI models may produce different distributions of responses.</li>
              <li><strong>Persona construction is subjective.</strong> The priors and evaluation weights assigned to each persona shape their responses.</li>
            </ul>
          </div>
        </Section>

        <Section title="Graph Relationships">
          <p>The similarity network uses cosine similarity on a feature vector including: GOAT distribution, LeBron rank, signing grade, title probability, legacy delta, narrative/substance split, and Jordan-LeBron split. Each node connects to its 3 most similar peers.</p>
          <p>The disagreement network uses a composite distance measure across Jordan-LeBron split difference, legacy delta difference, and signing grade difference. Each node connects to its most-opposed peer.</p>
        </Section>

        {/* Downloads */}
        <div id="download" className="mt-12">
          <h2 className="text-xl font-bold mb-4">Data Downloads</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { name: "Full Responses (JSON)", file: "responses.json" },
              { name: "Persona Definitions (JSON)", file: "personas.json" },
              { name: "Aggregate Metrics (JSON)", file: "metrics.json" },
              { name: "Graph Data (JSON)", file: "graph.json" },
              { name: "Reactions (CSV)", file: "reactions.csv" },
              { name: "Scenarios (CSV)", file: "scenarios.csv" },
              { name: "Methodology (JSON)", file: "methodology.json" },
            ].map((d) => (
              <a
                key={d.file}
                href={`/data/${d.file}`}
                download
                className="flex items-center gap-3 bg-[--bg-card] border border-[--border] rounded-lg p-3 hover:border-[--border-light] transition-colors"
              >
                <Download className="w-4 h-4 text-[--cyan]" />
                <div>
                  <p className="text-sm font-medium">{d.name}</p>
                  <p className="text-[10px] text-[--text-dim]">{d.file}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-xl font-semibold mb-3">{title}</h2>
      <div className="text-sm text-[--text-muted] leading-relaxed space-y-2">
        {children}
      </div>
    </section>
  );
}
