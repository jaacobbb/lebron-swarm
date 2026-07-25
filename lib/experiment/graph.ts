/**
 * Graph construction for the personality network.
 * Builds similarity and disagreement edges.
 */

import type { GraphNode, GraphEdge } from "./schemas";
import { CATEGORY_COLORS } from "../constants/colors";

interface AgentForGraph {
  personaId: number;
  slug: string;
  displayName: string;
  category: string;
  experimentGroup: string;
  isPublicFigure: boolean;
  baseline: {
    topFive: { rank: number; player: string }[];
    lebronAllTimeRank: number;
    goatProbabilities: { michaelJordan: number; lebronJames: number };
    criteriaWeights: Record<string, number>;
  };
  final: {
    finalTopFive: { rank: number; player: string }[];
    finalLebronRank: number;
    finalGoatProbabilities: { michaelJordan: number; lebronJames: number };
    jordanLebronSplit: { michaelJordan: number; lebronJames: number };
    signingGrade: number;
    phillyTitleProbability: number;
    legacyDelta: number;
    substanceNarrativeSplit: { basketballSubstance: number; narrativeEmotional: number };
    reactionClass: string;
    initialReaction: string;
    consideredReaction: string;
    confidence: number;
  };
}

function primaryGoat(probs: Record<string, number>): string {
  const goatMap: Record<string, string> = {
    michaelJordan: "Michael Jordan",
    lebronJames: "LeBron James",
    kareemAbdulJabbar: "Kareem Abdul-Jabbar",
    billRussell: "Bill Russell",
    wiltChamberlain: "Wilt Chamberlain",
    magicJohnson: "Magic Johnson",
    larryBird: "Larry Bird",
    kobeBryant: "Kobe Bryant",
    timDuncan: "Tim Duncan",
    shaquilleONeal: "Shaquille O'Neal",
    stephenCurry: "Stephen Curry",
    other: "Other",
  };
  let max = 0;
  let maxKey = "michaelJordan";
  for (const [key, val] of Object.entries(probs)) {
    if (val > max) {
      max = val;
      maxKey = key;
    }
  }
  return goatMap[maxKey] || maxKey;
}

function buildFeatureVector(agent: AgentForGraph): number[] {
  const f = agent.final;
  return [
    f.finalGoatProbabilities.michaelJordan / 100,
    f.finalGoatProbabilities.lebronJames / 100,
    f.finalLebronRank / 11,
    f.signingGrade / 100,
    f.phillyTitleProbability / 100,
    (f.legacyDelta + 10) / 20,
    f.substanceNarrativeSplit.basketballSubstance / 100,
    f.jordanLebronSplit.lebronJames / 100,
    f.confidence / 100,
  ];
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  magA = Math.sqrt(magA);
  magB = Math.sqrt(magB);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (magA * magB);
}

function disagreementScore(a: AgentForGraph, b: AgentForGraph): number {
  const jlDiff = Math.abs(
    a.final.jordanLebronSplit.lebronJames - b.final.jordanLebronSplit.lebronJames
  );
  const legacyDiff = Math.abs(a.final.legacyDelta - b.final.legacyDelta);
  const gradeDiff = Math.abs(a.final.signingGrade - b.final.signingGrade);
  return (jlDiff / 100 + legacyDiff / 20 + gradeDiff / 100) / 3;
}

export function buildGraphData(agents: AgentForGraph[]): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  const featureVectors = agents.map((a) => buildFeatureVector(a));
  const nodes: GraphNode[] = [];
  const similarityEdges: GraphEdge[] = [];
  const disagreementEdges: GraphEdge[] = [];

  // Build nodes with initial positions using a simple circular layout
  // Will be refined by ForceAtlas2 on the client
  const n = agents.length;
  for (let i = 0; i < n; i++) {
    const agent = agents[i];
    const angle = (2 * Math.PI * i) / n;
    const radius = 5;
    // Cluster by category
    const categoryOffsets: Record<string, number> = {
      public_figure_simulation: 0,
      fan_archetype: 1,
      basketball_role: 2,
      cultural_demographic: 3,
      adversarial_epistemic: 4,
    };
    const catOffset = (categoryOffsets[agent.category] || 0) * ((2 * Math.PI) / 5);
    const x = Math.cos(angle + catOffset) * radius + (Math.random() - 0.5) * 2;
    const y = Math.sin(angle + catOffset) * radius + (Math.random() - 0.5) * 2;

    const goatDelta =
      agent.final.finalGoatProbabilities.lebronJames -
      agent.baseline.goatProbabilities.lebronJames;

    const polarization = Math.abs(agent.final.signingGrade - 50) / 50;

    nodes.push({
      id: agent.slug,
      personaId: agent.personaId,
      displayName: agent.displayName,
      category: agent.category as GraphNode["category"],
      experimentGroup: agent.experimentGroup as GraphNode["experimentGroup"],
      isPublicFigure: agent.isPublicFigure,
      baselinePrimaryGoat: primaryGoat(agent.baseline.goatProbabilities as Record<string, number>),
      finalPrimaryGoat: primaryGoat(agent.final.finalGoatProbabilities as Record<string, number>),
      baselineLebronRank: agent.baseline.lebronAllTimeRank,
      finalLebronRank: agent.final.finalLebronRank,
      lebronRankDelta: agent.final.finalLebronRank - agent.baseline.lebronAllTimeRank,
      goatProbabilityDelta: Math.round(goatDelta * 10) / 10,
      signingGrade: agent.final.signingGrade,
      phillyTitleProbability: agent.final.phillyTitleProbability,
      legacyDelta: agent.final.legacyDelta,
      initialReaction: agent.final.initialReaction,
      consideredReaction: agent.final.consideredReaction,
      confidence: agent.final.confidence,
      polarizationScore: Math.round(polarization * 100) / 100,
      x,
      y,
      size: agent.isPublicFigure ? 8 : 5 + polarization * 3,
      color: CATEGORY_COLORS[agent.category] || "hsl(220, 15%, 50%)",
    });
  }

  // Build similarity edges: connect each node to top 3-4 most similar
  for (let i = 0; i < n; i++) {
    const similarities: { j: number; sim: number }[] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      similarities.push({ j, sim: cosineSimilarity(featureVectors[i], featureVectors[j]) });
    }
    similarities.sort((a, b) => b.sim - a.sim);
    const topK = similarities.slice(0, 3);
    for (const { j, sim } of topK) {
      const edgeId = `sim-${Math.min(i, j)}-${Math.max(i, j)}`;
      if (!similarityEdges.find((e) => e.id === edgeId)) {
        similarityEdges.push({
          id: edgeId,
          source: agents[i].slug,
          target: agents[j].slug,
          weight: Math.round(sim * 100) / 100,
          type: "similarity",
        });
      }
    }
  }

  // Build disagreement edges: connect each node to 1-2 most opposed
  for (let i = 0; i < n; i++) {
    const disagreements: { j: number; score: number }[] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      disagreements.push({ j, score: disagreementScore(agents[i], agents[j]) });
    }
    disagreements.sort((a, b) => b.score - a.score);
    const topDisagree = disagreements.slice(0, 1);
    for (const { j, score } of topDisagree) {
      const edgeId = `dis-${Math.min(i, j)}-${Math.max(i, j)}`;
      if (!disagreementEdges.find((e) => e.id === edgeId)) {
        disagreementEdges.push({
          id: edgeId,
          source: agents[i].slug,
          target: agents[j].slug,
          weight: Math.round(score * 100) / 100,
          type: "disagreement",
        });
      }
    }
  }

  return {
    nodes,
    edges: [...similarityEdges, ...disagreementEdges],
  };
}
