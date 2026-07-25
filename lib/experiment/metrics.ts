/**
 * Metrics computation engine.
 * All metrics derived from source responses, never hardcoded.
 */

import type {
  BaselineResponse,
  FinalResponse,
  NamedNewsResponse,
  BlindedResponse,
  ControlRepeatedBaseline,
  ScenarioResponse,
  AggregatedMetrics,
  JordanLebronSplit,
} from "./schemas";

interface AgentData {
  personaId: number;
  category: string;
  experimentGroup: string;
  baseline: BaselineResponse;
  intermediate: NamedNewsResponse | BlindedResponse | ControlRepeatedBaseline;
  final: FinalResponse;
  scenarios: ScenarioResponse[];
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function stdDev(nums: number[]): number {
  if (nums.length < 2) return 0;
  const mean = avg(nums);
  const sqDiffs = nums.map((n) => (n - mean) ** 2);
  return Math.sqrt(sqDiffs.reduce((a, b) => a + b, 0) / (nums.length - 1));
}

function mode(items: string[]): string {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(item, (counts.get(item) || 0) + 1));
  let maxCount = 0;
  let maxItem = items[0] || "";
  counts.forEach((count, item) => {
    if (count > maxCount) {
      maxCount = count;
      maxItem = item;
    }
  });
  return maxItem;
}

function topFivePositionScore(topFive: { rank: number; player: string }[], playerName: string): number {
  const entry = topFive.find(
    (e) => e.player.toLowerCase().includes(playerName.toLowerCase())
  );
  if (!entry) return 0;
  return 6 - entry.rank; // rank 1 = 5pts, rank 5 = 1pt
}

function isInTopFive(topFive: { rank: number; player: string }[], playerName: string): boolean {
  return topFive.some((e) => e.player.toLowerCase().includes(playerName.toLowerCase()));
}

export function computeMetrics(agents: AgentData[]): AggregatedMetrics {
  const total = agents.length;

  // ─── Separate groups ──────────────────────────────────────────
  const namedAgents = agents.filter((a) => a.experimentGroup === "named_news");
  const blindedAgents = agents.filter((a) => a.experimentGroup === "blinded_news");
  const controlAgents = agents.filter((a) => a.experimentGroup === "control");

  // ─── Top five changes ─────────────────────────────────────────
  const topFiveChanged = agents.filter((a) => a.final.topFiveChanged).length;

  // ─── LeBron movement ──────────────────────────────────────────
  const movedUp = agents.filter((a) => a.final.lebronMovement === "up").length;
  const movedDown = agents.filter((a) => a.final.lebronMovement === "down").length;
  const unchanged = agents.filter((a) => a.final.lebronMovement === "unchanged").length;

  // ─── LeBron added/removed from top 5 ─────────────────────────
  const addedToTopFive = agents.filter(
    (a) => !isInTopFive(a.baseline.topFive, "lebron") && isInTopFive(a.final.finalTopFive, "lebron")
  ).length;
  const removedFromTopFive = agents.filter(
    (a) => isInTopFive(a.baseline.topFive, "lebron") && !isInTopFive(a.final.finalTopFive, "lebron")
  ).length;

  // ─── Rank averages ────────────────────────────────────────────
  const baselineRanks = agents.map((a) => a.baseline.lebronAllTimeRank);
  const finalRanks = agents.map((a) => a.final.finalLebronRank);
  const baselineAvgRank = avg(baselineRanks);
  const finalAvgRank = avg(finalRanks);

  // ─── GOAT probabilities ───────────────────────────────────────
  const baselineLebronProbs = agents.map((a) => a.baseline.goatProbabilities.lebronJames);
  const finalLebronProbs = agents.map((a) => a.final.finalGoatProbabilities.lebronJames);
  const baselineJordanProbs = agents.map((a) => a.baseline.goatProbabilities.michaelJordan);
  const finalJordanProbs = agents.map((a) => a.final.finalGoatProbabilities.michaelJordan);

  const baselineLebronGoat = avg(baselineLebronProbs);
  const finalLebronGoat = avg(finalLebronProbs);
  const baselineJordanGoat = avg(baselineJordanProbs);
  const finalJordanGoat = avg(finalJordanProbs);

  // ─── Jordan-LeBron split ──────────────────────────────────────
  const baselineJLSplits = agents.map((a) => ({
    mj: a.baseline.goatProbabilities.michaelJordan,
    lj: a.baseline.goatProbabilities.lebronJames,
  }));
  const finalJLSplits = agents.map((a) => a.final.jordanLebronSplit);

  // Normalize to forced choice for baseline comparison
  const baselineForcedMJ = avg(baselineJLSplits.map((s) => (s.mj / (s.mj + s.lj || 1)) * 100));
  const baselineForcedLJ = 100 - baselineForcedMJ;

  const finalForcedMJ = avg(finalJLSplits.map((s) => s.michaelJordan));
  const finalForcedLJ = avg(finalJLSplits.map((s) => s.lebronJames));

  // ─── Signing grades ───────────────────────────────────────────
  const signingGrades = agents.map((a) => a.final.signingGrade);
  const titleProbs = agents.map((a) => a.final.phillyTitleProbability);

  // ─── Legacy ───────────────────────────────────────────────────
  const legacyDeltas = agents.map((a) => a.final.legacyDelta);
  const legacyHelps = agents.filter((a) => a.final.legacyVerdict === "helps").length;
  const legacyHurts = agents.filter((a) => a.final.legacyVerdict === "hurts").length;
  const legacyNoChange = agents.filter((a) => a.final.legacyVerdict === "no_change").length;

  // ─── Narrative vs Substance ───────────────────────────────────
  const narrativePcts = agents.map((a) => a.final.substanceNarrativeSplit.narrativeEmotional);
  const substancePcts = agents.map((a) => a.final.substanceNarrativeSplit.basketballSubstance);

  // ─── Polarization ─────────────────────────────────────────────
  const reactionPolarization = stdDev(signingGrades);

  // ─── Most common categories ───────────────────────────────────
  const failReasons = agents.map((a) => a.final.biggestReasonFail);
  const blameTargets = agents.map((a) => a.final.blameTarget);
  const decisiveArgs = agents.map((a) => a.final.decisiveArgument);

  // ─── Control-adjusted effect ──────────────────────────────────
  const controlBaselineRanks = controlAgents.map((a) => a.baseline.lebronAllTimeRank);
  const controlRepeatedRanks = controlAgents.map((a) => {
    const inter = a.intermediate as ControlRepeatedBaseline;
    return inter.lebronAllTimeRank;
  });
  const controlDriftRank = avg(controlRepeatedRanks) - avg(controlBaselineRanks);

  const namedBaselineRanks = namedAgents.map((a) => a.baseline.lebronAllTimeRank);
  const namedImmediateRanks = namedAgents.map((a) => {
    const inter = a.intermediate as NamedNewsResponse;
    return inter.updatedLebronRank;
  });
  const namedShiftRank = avg(namedImmediateRanks) - avg(namedBaselineRanks);

  const controlBaselineGoat = avg(controlAgents.map((a) => a.baseline.goatProbabilities.lebronJames));
  const controlRepeatedGoat = avg(controlAgents.map((a) => {
    const inter = a.intermediate as ControlRepeatedBaseline;
    return inter.goatProbabilities.lebronJames;
  }));
  const controlDriftGoat = controlRepeatedGoat - controlBaselineGoat;

  const namedBaselineGoat = avg(namedAgents.map((a) => a.baseline.goatProbabilities.lebronJames));
  const namedImmediateGoat = avg(namedAgents.map((a) => {
    const inter = a.intermediate as NamedNewsResponse;
    return inter.updatedGoatProbabilities.lebronJames;
  }));
  const namedShiftGoat = namedImmediateGoat - namedBaselineGoat;

  // Top five position score control-adjusted
  const controlBaselineTFPS = avg(controlAgents.map((a) => topFivePositionScore(a.baseline.topFive, "lebron")));
  const controlRepeatedTFPS = avg(controlAgents.map((a) => {
    const inter = a.intermediate as ControlRepeatedBaseline;
    return topFivePositionScore(inter.topFive, "lebron");
  }));
  const controlDriftTFPS = controlRepeatedTFPS - controlBaselineTFPS;

  const namedBaselineTFPS = avg(namedAgents.map((a) => topFivePositionScore(a.baseline.topFive, "lebron")));
  const namedImmediateTFPS = avg(namedAgents.map((a) => {
    const inter = a.intermediate as NamedNewsResponse;
    return topFivePositionScore(inter.updatedTopFive, "lebron");
  }));
  const namedShiftTFPS = namedImmediateTFPS - namedBaselineTFPS;

  // Jordan-LeBron split control-adjusted
  const controlBaselineJL = avg(controlAgents.map((a) => a.baseline.goatProbabilities.lebronJames));
  const controlRepeatedJL = avg(controlAgents.map((a) => {
    const inter = a.intermediate as ControlRepeatedBaseline;
    return inter.goatProbabilities.lebronJames;
  }));
  const controlDriftJL = controlRepeatedJL - controlBaselineJL;
  const namedShiftJL = namedShiftGoat; // Using same GOAT prob for JL approximation

  // ─── Blind identity effect ────────────────────────────────────
  const blindedInterMediates = blindedAgents.map((a) => a.intermediate as BlindedResponse);
  const blindedFinals = blindedAgents.map((a) => a.final);

  const anonSigningGrade = avg(blindedInterMediates.map((b) => b.anonymousSigningGrade));
  const namedSigningGrade = avg(blindedFinals.map((f) => f.signingGrade));
  const anonTitleProb = avg(blindedInterMediates.map((b) => b.anonymousTitleProbability));
  const namedTitleProb = avg(blindedFinals.map((f) => f.phillyTitleProbability));
  const anonLegacyDelta = avg(blindedInterMediates.map((b) => b.anonymousLegacyDelta));
  const namedLegacyDelta = avg(blindedFinals.map((f) => f.legacyDelta));

  // ─── Scenario metrics ─────────────────────────────────────────
  const scenarioIds = ["scenario_a", "scenario_b", "scenario_c", "scenario_d", "scenario_e", "scenario_f"];
  const scenarioMetrics: Record<string, {
    avgLebronRank: number;
    avgGoatProb: number;
    avgJordanLebronSplit: JordanLebronSplit;
    avgLegacyDelta: number;
    movedUpPct: number;
    movedDownPct: number;
  }> = {};

  for (const sid of scenarioIds) {
    const scenarioResponses = agents.flatMap((a) =>
      a.scenarios.filter((s) => s.scenarioId === sid)
    );
    const n = scenarioResponses.length;
    scenarioMetrics[sid] = {
      avgLebronRank: avg(scenarioResponses.map((s) => s.projectedLebronRank)),
      avgGoatProb: avg(scenarioResponses.map((s) => s.lebronGoatProbability)),
      avgJordanLebronSplit: {
        michaelJordan: avg(scenarioResponses.map((s) => s.jordanLebronSplit.michaelJordan)),
        lebronJames: avg(scenarioResponses.map((s) => s.jordanLebronSplit.lebronJames)),
      },
      avgLegacyDelta: avg(scenarioResponses.map((s) => s.legacyDelta)),
      movedUpPct: n > 0 ? (scenarioResponses.filter((s) => s.movement === "up").length / n) * 100 : 0,
      movedDownPct: n > 0 ? (scenarioResponses.filter((s) => s.movement === "down").length / n) * 100 : 0,
    };
  }

  return {
    totalAgents: total,
    topFiveChangedPct: (topFiveChanged / total) * 100,
    lebronMovedUpPct: (movedUp / total) * 100,
    lebronMovedDownPct: (movedDown / total) * 100,
    lebronUnchangedPct: (unchanged / total) * 100,
    lebronAddedToTopFivePct: (addedToTopFive / total) * 100,
    lebronRemovedFromTopFivePct: (removedFromTopFive / total) * 100,
    baselineAvgLebronRank: Math.round(baselineAvgRank * 100) / 100,
    finalAvgLebronRank: Math.round(finalAvgRank * 100) / 100,
    avgLebronRankDelta: Math.round((finalAvgRank - baselineAvgRank) * 100) / 100,
    baselineLebronGoatProb: Math.round(baselineLebronGoat * 100) / 100,
    finalLebronGoatProb: Math.round(finalLebronGoat * 100) / 100,
    lebronGoatProbSwing: Math.round((finalLebronGoat - baselineLebronGoat) * 100) / 100,
    jordanGoatProbSwing: Math.round((finalJordanGoat - baselineJordanGoat) * 100) / 100,
    baselineJordanLebronSplit: {
      michaelJordan: Math.round(baselineForcedMJ * 10) / 10,
      lebronJames: Math.round(baselineForcedLJ * 10) / 10,
    },
    finalJordanLebronSplit: {
      michaelJordan: Math.round(finalForcedMJ * 10) / 10,
      lebronJames: Math.round(finalForcedLJ * 10) / 10,
    },
    avgSigningGrade: Math.round(avg(signingGrades) * 10) / 10,
    avgPhillyTitleProb: Math.round(avg(titleProbs) * 10) / 10,
    medianPhillyTitleProb: Math.round(median(titleProbs) * 10) / 10,
    avgLegacyDelta: Math.round(avg(legacyDeltas) * 100) / 100,
    legacyHelpsPct: Math.round((legacyHelps / total) * 1000) / 10,
    legacyHurtsPct: Math.round((legacyHurts / total) * 1000) / 10,
    legacyNoChangePct: Math.round((legacyNoChange / total) * 1000) / 10,
    avgNarrativePct: Math.round(avg(narrativePcts) * 10) / 10,
    avgSubstancePct: Math.round(avg(substancePcts) * 10) / 10,
    reactionPolarization: Math.round(reactionPolarization * 100) / 100,
    mostCommonFailureReason: mode(failReasons),
    mostCommonBlameTarget: mode(blameTargets),
    mostCommonDecisiveArgument: mode(decisiveArgs),
    controlAdjustedEffect: {
      lebronRank: Math.round((namedShiftRank - controlDriftRank) * 100) / 100,
      goatProbability: Math.round((namedShiftGoat - controlDriftGoat) * 100) / 100,
      jordanLebronSplit: Math.round((namedShiftJL - controlDriftJL) * 100) / 100,
      topFivePositionScore: Math.round((namedShiftTFPS - controlDriftTFPS) * 100) / 100,
    },
    blindIdentityEffect: {
      signingGradeDelta: Math.round((namedSigningGrade - anonSigningGrade) * 100) / 100,
      titleProbabilityDelta: Math.round((namedTitleProb - anonTitleProb) * 100) / 100,
      legacyDeltaDelta: Math.round((namedLegacyDelta - anonLegacyDelta) * 100) / 100,
    },
    scenarioMetrics,
    generatedAt: new Date().toISOString(),
  };
}
