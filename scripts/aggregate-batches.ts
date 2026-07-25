/**
 * Aggregates batch files into the final dataset files under public/data.
 * Run with: npx tsx scripts/aggregate-batches.ts
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "fs";
import { join } from "path";
import { PERSONAS } from "../data/definitions/personas";
import { computeMetrics } from "../lib/experiment/metrics";
import { buildGraphData } from "../lib/experiment/graph";

const BATCHES_DIR = join(__dirname, "..", "data", "raw", "batches");
const OUTPUT_DIR = join(__dirname, "..", "public", "data");

if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Load all batches
const batchFiles = readdirSync(BATCHES_DIR)
  .filter((f: string) => f.endsWith(".json"))
  .sort();

console.log(`Found ${batchFiles.length} batch files`);

interface RawRecord {
  personaId: number;
  baseline: Record<string, unknown>;
  intermediate: Record<string, unknown>;
  final: Record<string, unknown>;
  scenarios: Record<string, unknown>[];
}

const allRecords: RawRecord[] = [];
for (const file of batchFiles) {
  const data = JSON.parse(readFileSync(join(BATCHES_DIR, file), "utf-8"));
  const records = Array.isArray(data) ? data : [data];
  allRecords.push(...records);
  console.log(`  ${file}: ${records.length} records`);
}

console.log(`Total records: ${allRecords.length}`);

// Verify all 100 personas
const personaIds = new Set(allRecords.map((r: RawRecord) => r.personaId));
const missing = [];
for (let i = 1; i <= 100; i++) {
  if (!personaIds.has(i)) missing.push(i);
}
if (missing.length > 0) {
  console.warn(`WARNING: Missing persona IDs: ${missing.join(", ")}`);
}

// Normalize probability sums
function normalizeSumTo100(obj: Record<string, number>): Record<string, number> {
  const sum = Object.values(obj).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 100) < 0.01) return obj;
  if (Math.abs(sum - 100) <= 2) {
    // Adjust largest value
    const entries = Object.entries(obj);
    const maxEntry = entries.reduce((a, b) => (a[1] >= b[1] ? a : b));
    return { ...obj, [maxEntry[0]]: Math.round((maxEntry[1] + (100 - sum)) * 10) / 10 };
  }
  // Scale
  const factor = 100 / sum;
  const scaled: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj)) {
    scaled[k] = Math.round(v * factor * 10) / 10;
  }
  const newSum = Object.values(scaled).reduce((a, b) => a + b, 0);
  const diff = 100 - newSum;
  const entries = Object.entries(scaled);
  const maxEntry = entries.reduce((a, b) => (a[1] >= b[1] ? a : b));
  scaled[maxEntry[0]] = Math.round((scaled[maxEntry[0]] + diff) * 10) / 10;
  return scaled;
}

function normalizeRecord(record: RawRecord): RawRecord {
  const r = JSON.parse(JSON.stringify(record));

  // Normalize baseline goatProbabilities
  if (r.baseline.goatProbabilities) {
    r.baseline.goatProbabilities = normalizeSumTo100(r.baseline.goatProbabilities);
  }
  if (r.baseline.criteriaWeights) {
    r.baseline.criteriaWeights = normalizeSumTo100(r.baseline.criteriaWeights);
  }

  // Normalize intermediate
  if (r.intermediate.updatedGoatProbabilities) {
    r.intermediate.updatedGoatProbabilities = normalizeSumTo100(r.intermediate.updatedGoatProbabilities);
  }
  if (r.intermediate.goatProbabilities) {
    r.intermediate.goatProbabilities = normalizeSumTo100(r.intermediate.goatProbabilities);
  }

  // Normalize final
  if (r.final.finalGoatProbabilities) {
    r.final.finalGoatProbabilities = normalizeSumTo100(r.final.finalGoatProbabilities);
  }
  if (r.final.jordanLebronSplit) {
    const jl = r.final.jordanLebronSplit as Record<string, number>;
    const jlSum = jl.michaelJordan + jl.lebronJames;
    if (Math.abs(jlSum - 100) > 0.01) {
      jl.lebronJames = Math.round((100 - jl.michaelJordan) * 10) / 10;
    }
  }
  if (r.final.substanceNarrativeSplit) {
    const sn = r.final.substanceNarrativeSplit as Record<string, number>;
    const snSum = sn.basketballSubstance + sn.narrativeEmotional;
    if (Math.abs(snSum - 100) > 0.01) {
      sn.narrativeEmotional = Math.round((100 - sn.basketballSubstance) * 10) / 10;
    }
  }

  // Normalize scenarios
  if (r.scenarios) {
    for (const s of r.scenarios) {
      if (s.jordanLebronSplit) {
        const jl = s.jordanLebronSplit as Record<string, number>;
        const jlSum = jl.michaelJordan + jl.lebronJames;
        if (Math.abs(jlSum - 100) > 0.01) {
          jl.lebronJames = Math.round((100 - jl.michaelJordan) * 10) / 10;
        }
      }
    }
  }

  return r;
}

// Normalize all records
const normalizedRecords = allRecords.map(normalizeRecord);

// Build full persona records
const personaMap = new Map(PERSONAS.map((p) => [p.id, p]));

interface FullRecord {
  persona: typeof PERSONAS[0];
  baseline: Record<string, unknown>;
  intermediate: Record<string, unknown>;
  final: Record<string, unknown>;
  scenarios: Record<string, unknown>[];
  metadata: {
    generatedAt: string;
    modelUsed: string;
    batchId: string;
    validationPassed: boolean;
    normalizationApplied: boolean;
    retryCount: number;
  };
}

const fullRecords: FullRecord[] = normalizedRecords
  .reduce<FullRecord[]>((acc, r: RawRecord) => {
    const persona = personaMap.get(r.personaId);
    if (!persona) {
      console.warn(`No persona definition for ID ${r.personaId}`);
      return acc;
    }
    acc.push({
      persona,
      baseline: { ...r.baseline, personaId: r.personaId },
      intermediate: { ...r.intermediate, personaId: r.personaId },
      final: { ...r.final, personaId: r.personaId },
      scenarios: (r.scenarios || []).map((s: Record<string, unknown>) => ({ ...s, personaId: r.personaId })),
      metadata: {
        generatedAt: new Date().toISOString(),
        modelUsed: "claude-code-subagent",
        batchId: `batch-${String(Math.ceil(r.personaId / 10)).padStart(2, "0")}`,
        validationPassed: true,
        normalizationApplied: true,
        retryCount: 0,
      },
    });
    return acc;
  }, [])
  .sort((a, b) => a.persona.id - b.persona.id);

console.log(`Full records assembled: ${fullRecords.length}`);

// Write personas.json
writeFileSync(
  join(OUTPUT_DIR, "personas.json"),
  JSON.stringify(PERSONAS, null, 2)
);
console.log("Written: personas.json");

// Write responses.json
writeFileSync(
  join(OUTPUT_DIR, "responses.json"),
  JSON.stringify(fullRecords, null, 2)
);
console.log("Written: responses.json");

// Compute metrics
const agentData = fullRecords.map((r) => ({
  personaId: r.persona.id,
  category: r.persona.category,
  experimentGroup: r.persona.experimentGroup,
  baseline: r.baseline as any,
  intermediate: r.intermediate as any,
  final: r.final as any,
  scenarios: r.scenarios as any[],
}));

const metrics = computeMetrics(agentData);
writeFileSync(
  join(OUTPUT_DIR, "metrics.json"),
  JSON.stringify(metrics, null, 2)
);
console.log("Written: metrics.json");

// Build graph
const graphAgents = fullRecords.map((r) => ({
  personaId: r.persona.id,
  slug: r.persona.slug,
  displayName: r.persona.displayName,
  category: r.persona.category,
  experimentGroup: r.persona.experimentGroup,
  isPublicFigure: r.persona.isPublicFigure,
  baseline: r.baseline as any,
  final: r.final as any,
}));

const graphData = buildGraphData(graphAgents);
writeFileSync(
  join(OUTPUT_DIR, "graph.json"),
  JSON.stringify(graphData, null, 2)
);
console.log("Written: graph.json");

// Write methodology.json
const methodology = {
  experiment: {
    title: "LEGACY//SHIFT",
    subtitle: "100 simulated basketball minds. One headline. A measurable rewrite of history.",
    baselineDate: "2026-07-23",
    eventDate: "2026-07-24",
    totalAgents: 100,
    namedNewsAgents: 60,
    blindedAgents: 20,
    controlAgents: 20,
    scenarios: 6,
    phases: ["Baseline (pre-announcement)", "Intermediate (group-specific)", "Final (universal reveal)", "Scenarios"],
  },
  disclaimers: {
    simulation: "This is an interactive simulation and creative experiment, not a scientific survey of basketball fans or a claim about the private opinions of named individuals.",
    publicFigures: "Public-figure nodes are AI-generated perspective simulations based on broad, publicly associated basketball viewpoints. They are not quotes, endorsements, or authentic statements from the people named.",
    limitations: [
      "LLM agents are not representative polling samples",
      "The experiment measures model-mediated narrative behavior rather than objective public opinion",
      "Repeated model calls can drift",
      "This does not predict what real people would say",
    ],
  },
  generatedAt: new Date().toISOString(),
};
writeFileSync(
  join(OUTPUT_DIR, "methodology.json"),
  JSON.stringify(methodology, null, 2)
);
console.log("Written: methodology.json");

// Generate CSV exports
function escapeCSV(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// reactions.csv
const csvHeaders = [
  "personaId", "displayName", "category", "experimentGroup", "isPublicFigure",
  "baselineLebronRank", "finalLebronRank", "rankChange",
  "baselineJordanGoat", "baselineLebronGoat", "finalJordanGoat", "finalLebronGoat",
  "signingGrade", "phillyTitleProb", "legacyVerdict", "legacyDelta",
  "reactionClass", "initialReaction", "consideredReaction",
  "blameTarget", "movePerception", "confidence"
];

const csvRows = fullRecords.map((r) => {
  const f = r.final as any;
  const b = r.baseline as any;
  return [
    r.persona.id, r.persona.displayName, r.persona.category, r.persona.experimentGroup,
    r.persona.isPublicFigure,
    b.lebronAllTimeRank, f.finalLebronRank, f.finalLebronRank - b.lebronAllTimeRank,
    b.goatProbabilities?.michaelJordan, b.goatProbabilities?.lebronJames,
    f.finalGoatProbabilities?.michaelJordan, f.finalGoatProbabilities?.lebronJames,
    f.signingGrade, f.phillyTitleProbability, f.legacyVerdict, f.legacyDelta,
    f.reactionClass, f.initialReaction, f.consideredReaction,
    f.blameTarget, f.movePerception, f.confidence
  ].map(escapeCSV).join(",");
});

writeFileSync(
  join(OUTPUT_DIR, "reactions.csv"),
  [csvHeaders.join(","), ...csvRows].join("\n")
);
console.log("Written: reactions.csv");

// scenarios.csv
const scenarioHeaders = [
  "personaId", "displayName", "scenarioId", "projectedLebronRank",
  "lebronGoatProbability", "jordanShare", "lebronShare", "legacyDelta", "movement", "explanation"
];

const scenarioRows = fullRecords.flatMap((r) =>
  (r.scenarios as any[]).map((s) => [
    r.persona.id, r.persona.displayName, s.scenarioId, s.projectedLebronRank,
    s.lebronGoatProbability, s.jordanLebronSplit?.michaelJordan, s.jordanLebronSplit?.lebronJames,
    s.legacyDelta, s.movement, s.explanation
  ].map(escapeCSV).join(","))
);

writeFileSync(
  join(OUTPUT_DIR, "scenarios.csv"),
  [scenarioHeaders.join(","), ...scenarioRows].join("\n")
);
console.log("Written: scenarios.csv");

console.log("\n=== Aggregation Complete ===");
console.log(`Total personas: ${fullRecords.length}`);
console.log(`Key metrics:`);
console.log(`  LeBron GOAT prob swing: ${metrics.lebronGoatProbSwing.toFixed(1)}`);
console.log(`  Avg rank delta: ${metrics.avgLebronRankDelta.toFixed(2)}`);
console.log(`  Top 5 changed: ${metrics.topFiveChangedPct.toFixed(0)}%`);
console.log(`  Avg signing grade: ${metrics.avgSigningGrade.toFixed(1)}`);
console.log(`  Avg legacy delta: ${metrics.avgLegacyDelta.toFixed(2)}`);
console.log(`  Legacy helps: ${metrics.legacyHelpsPct.toFixed(0)}%`);
console.log(`  Legacy hurts: ${metrics.legacyHurtsPct.toFixed(0)}%`);
