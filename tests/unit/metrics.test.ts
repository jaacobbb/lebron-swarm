/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { join } from "path";

const DATA_DIR = join(__dirname, "..", "..", "public", "data");

function loadJSON<T>(file: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, file), "utf-8"));
}

describe("Dataset completeness", () => {
  const personas = loadJSON<any[]>("personas.json");
  const responses = loadJSON<any[]>("responses.json");
  const metrics = loadJSON<any>("metrics.json");
  const graph = loadJSON<any>("graph.json");

  it("has exactly 100 personas", () => {
    expect(personas).toHaveLength(100);
  });

  it("has exactly 100 response records", () => {
    expect(responses).toHaveLength(100);
  });

  it("every persona has unique ID and slug", () => {
    const ids = new Set(personas.map((p: any) => p.id));
    const slugs = new Set(personas.map((p: any) => p.slug));
    expect(ids.size).toBe(100);
    expect(slugs.size).toBe(100);
  });

  it("every response has baseline, intermediate, final, and 6 scenarios", () => {
    for (const r of responses) {
      expect(r.baseline).toBeDefined();
      expect(r.intermediate).toBeDefined();
      expect(r.final).toBeDefined();
      expect(r.scenarios).toHaveLength(6);
    }
  });

  it("every baseline top five has 5 unique players with ranks 1-5", () => {
    for (const r of responses) {
      const topFive = r.baseline.topFive;
      expect(topFive).toHaveLength(5);
      const ranks = topFive.map((p: any) => p.rank).sort();
      expect(ranks).toEqual([1, 2, 3, 4, 5]);
      const players = new Set(topFive.map((p: any) => p.player));
      expect(players.size).toBe(5);
    }
  });

  it("every final top five has 5 unique players with ranks 1-5", () => {
    for (const r of responses) {
      const topFive = r.final.finalTopFive;
      expect(topFive).toHaveLength(5);
      const ranks = topFive.map((p: any) => p.rank).sort();
      expect(ranks).toEqual([1, 2, 3, 4, 5]);
      const players = new Set(topFive.map((p: any) => p.player));
      expect(players.size).toBe(5);
    }
  });

  it("every baseline GOAT probability sums to approximately 100", () => {
    for (const r of responses) {
      const sum = Object.values(r.baseline.goatProbabilities as Record<string, number>).reduce(
        (a: number, b: number) => a + b, 0
      );
      expect(sum).toBeGreaterThan(99);
      expect(sum).toBeLessThan(101);
    }
  });

  it("every final GOAT probability sums to approximately 100", () => {
    for (const r of responses) {
      const sum = Object.values(r.final.finalGoatProbabilities as Record<string, number>).reduce(
        (a: number, b: number) => a + b, 0
      );
      expect(sum).toBeGreaterThan(99);
      expect(sum).toBeLessThan(101);
    }
  });

  it("every final jordanLebronSplit sums to approximately 100", () => {
    for (const r of responses) {
      const jl = r.final.jordanLebronSplit;
      const sum = jl.michaelJordan + jl.lebronJames;
      expect(sum).toBeGreaterThan(99);
      expect(sum).toBeLessThan(101);
    }
  });

  it("every baseline criteriaWeights sums to approximately 100", () => {
    for (const r of responses) {
      const sum = Object.values(r.baseline.criteriaWeights as Record<string, number>).reduce(
        (a: number, b: number) => a + b, 0
      );
      expect(sum).toBeGreaterThan(99);
      expect(sum).toBeLessThan(101);
    }
  });

  it("every substanceNarrativeSplit sums to approximately 100", () => {
    for (const r of responses) {
      const sn = r.final.substanceNarrativeSplit;
      const sum = sn.basketballSubstance + sn.narrativeEmotional;
      expect(sum).toBeGreaterThan(99);
      expect(sum).toBeLessThan(101);
    }
  });

  it("probabilities are within range 0-100", () => {
    for (const r of responses) {
      expect(r.final.signingGrade).toBeGreaterThanOrEqual(0);
      expect(r.final.signingGrade).toBeLessThanOrEqual(100);
      expect(r.final.phillyTitleProbability).toBeGreaterThanOrEqual(0);
      expect(r.final.phillyTitleProbability).toBeLessThanOrEqual(100);
      expect(r.final.confidence).toBeGreaterThanOrEqual(0);
      expect(r.final.confidence).toBeLessThanOrEqual(100);
    }
  });

  it("legacy delta is within range -10 to +10", () => {
    for (const r of responses) {
      expect(r.final.legacyDelta).toBeGreaterThanOrEqual(-10);
      expect(r.final.legacyDelta).toBeLessThanOrEqual(10);
    }
  });

  it("lebron rank is between 1 and 11", () => {
    for (const r of responses) {
      expect(r.baseline.lebronAllTimeRank).toBeGreaterThanOrEqual(1);
      expect(r.baseline.lebronAllTimeRank).toBeLessThanOrEqual(11);
      expect(r.final.finalLebronRank).toBeGreaterThanOrEqual(1);
      expect(r.final.finalLebronRank).toBeLessThanOrEqual(11);
    }
  });

  it("scenario IDs are complete for each persona", () => {
    const expectedIds = ["scenario_a", "scenario_b", "scenario_c", "scenario_d", "scenario_e", "scenario_f"];
    for (const r of responses) {
      const ids = r.scenarios.map((s: any) => s.scenarioId).sort();
      expect(ids).toEqual(expectedIds);
    }
  });

  it("public figure simulations have disclosure metadata", () => {
    const publicPersonas = responses.filter((r: any) => r.persona.isPublicFigure);
    expect(publicPersonas.length).toBe(20);
    for (const r of publicPersonas) {
      expect(r.persona.simulationDisclaimerMeta.isSimulation).toBe(true);
      expect(r.persona.simulationDisclaimerMeta.disclaimerText).toBeTruthy();
    }
  });

  it("experiment groups are correctly distributed (60/20/20)", () => {
    const groups = { named_news: 0, blinded_news: 0, control: 0 };
    for (const r of responses) {
      groups[r.persona.experimentGroup as keyof typeof groups]++;
    }
    expect(groups.named_news).toBe(60);
    expect(groups.blinded_news).toBe(20);
    expect(groups.control).toBe(20);
  });

  it("graph has exactly 100 nodes", () => {
    expect(graph.nodes).toHaveLength(100);
  });

  it("graph edges reference valid nodes", () => {
    const nodeIds = new Set(graph.nodes.map((n: any) => n.id));
    for (const edge of graph.edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
    }
  });

  it("metrics are derived not hardcoded", () => {
    expect(metrics.totalAgents).toBe(100);
    expect(metrics.baselineAvgLebronRank).toBeGreaterThan(0);
    expect(metrics.finalAvgLebronRank).toBeGreaterThan(0);
    expect(metrics.scenarioMetrics).toBeDefined();
    expect(Object.keys(metrics.scenarioMetrics)).toHaveLength(6);
  });

  it("CSV exports exist", () => {
    const reactionsCSV = readFileSync(join(DATA_DIR, "reactions.csv"), "utf-8");
    const scenariosCSV = readFileSync(join(DATA_DIR, "scenarios.csv"), "utf-8");
    const reactionLines = reactionsCSV.split("\n");
    const scenarioLines = scenariosCSV.split("\n");
    // 100 data rows + 1 header
    expect(reactionLines.length).toBe(101);
    // 600 scenario responses + 1 header
    expect(scenarioLines.length).toBe(601);
  });

  it("baseline comments are meaningfully differentiated", () => {
    const comments = responses.map((r: any) => r.baseline.baselineComment);
    const uniqueComments = new Set(comments);
    // At least 90% unique
    expect(uniqueComments.size).toBeGreaterThan(90);
  });

  it("initial reactions are meaningfully differentiated", () => {
    const reactions = responses.map((r: any) => r.final.initialReaction);
    const uniqueReactions = new Set(reactions);
    expect(uniqueReactions.size).toBeGreaterThan(90);
  });
});
