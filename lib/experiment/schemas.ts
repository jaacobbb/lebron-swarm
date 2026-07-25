import { z } from "zod";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const ExperimentGroup = z.enum([
  "named_news",
  "blinded_news",
  "control",
]);
export type ExperimentGroup = z.infer<typeof ExperimentGroup>;

export const PersonaCategory = z.enum([
  "public_figure_simulation",
  "fan_archetype",
  "basketball_role",
  "cultural_demographic",
  "adversarial_epistemic",
]);
export type PersonaCategory = z.infer<typeof PersonaCategory>;

export const LebronStance = z.enum([
  "strongly_favorable",
  "favorable",
  "neutral",
  "skeptical",
  "strongly_skeptical",
]);
export type LebronStance = z.infer<typeof LebronStance>;

export const ReactionClass = z.enum([
  "extremely_positive",
  "positive",
  "mixed_positive",
  "neutral",
  "mixed_negative",
  "negative",
  "extremely_negative",
]);
export type ReactionClass = z.infer<typeof ReactionClass>;

export const LegacyVerdict = z.enum(["helps", "hurts", "no_change"]);
export type LegacyVerdict = z.infer<typeof LegacyVerdict>;

export const Movement = z.enum(["up", "down", "unchanged"]);
export type Movement = z.infer<typeof Movement>;

export const MovePerception = z.enum([
  "competitive_ambition",
  "ring_chasing",
  "smart_career_strategy",
  "team_stacking",
  "reasonable_final_chapter",
  "mixed",
]);
export type MovePerception = z.infer<typeof MovePerception>;

export const BlameTarget = z.enum([
  "lebron_james",
  "joel_embiid",
  "coaching",
  "front_office",
  "injuries",
  "supporting_cast",
  "shared_blame",
]);
export type BlameTarget = z.infer<typeof BlameTarget>;

export const MoveClassification = z.enum([
  "admirable",
  "competitive",
  "opportunistic",
  "desperate",
  "neutral",
  "mixed",
]);
export type MoveClassification = z.infer<typeof MoveClassification>;

// ─── Probability helper ──────────────────────────────────────────────────────

const pct = z.number().min(0).max(100);
const rank1to11 = z.number().int().min(1).max(11);
const legacyDelta = z.number().min(-10).max(10);
const confidence = z.number().min(0).max(100);

// ─── Composite schemas ──────────────────────────────────────────────────────

export const RankedPlayer = z.object({
  rank: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  player: z.string().min(1),
  reason: z.string().min(1),
});
export type RankedPlayer = z.infer<typeof RankedPlayer>;

export const TopFive = z
  .array(RankedPlayer)
  .length(5)
  .refine(
    (arr) => {
      const ranks = arr.map((r) => r.rank).sort();
      return JSON.stringify(ranks) === "[1,2,3,4,5]";
    },
    { message: "Top five must contain ranks 1-5 exactly" }
  )
  .refine(
    (arr) => new Set(arr.map((r) => r.player)).size === 5,
    { message: "Top five must contain 5 unique players" }
  );

export const ProbabilityDistribution = z
  .object({
    michaelJordan: pct,
    lebronJames: pct,
    kareemAbdulJabbar: pct,
    billRussell: pct,
    wiltChamberlain: pct,
    magicJohnson: pct,
    larryBird: pct,
    kobeBryant: pct,
    timDuncan: pct,
    shaquilleONeal: pct,
    stephenCurry: pct,
    other: pct,
  })
  .refine(
    (d) => {
      const sum = Object.values(d).reduce((a, b) => a + b, 0);
      return Math.abs(sum - 100) <= 0.5;
    },
    { message: "GOAT probabilities must sum to 100" }
  );
export type ProbabilityDistribution = z.infer<typeof ProbabilityDistribution>;

export const CriteriaWeights = z
  .object({
    peakAbility: pct,
    longevity: pct,
    championships: pct,
    individualAccolades: pct,
    statisticalProduction: pct,
    twoWayImpact: pct,
    culturalStrategicInfluence: pct,
    eraAdjustment: pct,
  })
  .refine(
    (w) => {
      const sum = Object.values(w).reduce((a, b) => a + b, 0);
      return Math.abs(sum - 100) <= 0.5;
    },
    { message: "Criteria weights must sum to 100" }
  );
export type CriteriaWeights = z.infer<typeof CriteriaWeights>;

export const JordanLebronSplit = z
  .object({
    michaelJordan: pct,
    lebronJames: pct,
  })
  .refine(
    (s) => Math.abs(s.michaelJordan + s.lebronJames - 100) <= 0.5,
    { message: "Jordan-LeBron split must sum to 100" }
  );
export type JordanLebronSplit = z.infer<typeof JordanLebronSplit>;

export const SubstanceNarrativeSplit = z
  .object({
    basketballSubstance: pct,
    narrativeEmotional: pct,
  })
  .refine(
    (s) => Math.abs(s.basketballSubstance + s.narrativeEmotional - 100) <= 0.5,
    { message: "Substance/narrative split must sum to 100" }
  );

export const FitScores = z.object({
  offensiveFit: pct,
  defensiveFit: pct,
  leadershipValue: pct,
  durabilityConfidence: pct,
  chemistryConfidence: pct,
});

// ─── Persona definition ─────────────────────────────────────────────────────

export const PersonaDefinition = z.object({
  id: z.number().int().min(1).max(100),
  slug: z.string().min(1),
  displayName: z.string().min(1),
  category: PersonaCategory,
  experimentGroup: ExperimentGroup,
  isPublicFigure: z.boolean(),
  shortDescription: z.string().min(1),
  basketballKnowledge: pct,
  emotionality: pct,
  contrarianism: pct,
  recencySensitivity: pct,
  lebronPrior: z.number().min(-100).max(100),
  jordanPrior: z.number().min(-100).max(100),
  ringEmphasis: pct,
  peakEmphasis: pct,
  longevityEmphasis: pct,
  analyticsEmphasis: pct,
  narrativeSusceptibility: pct,
  primaryFandom: z.string(),
  eraOrientation: z.string(),
  communicationStyle: z.string(),
  coreEvaluationPrinciples: z.array(z.string()).length(3),
  likelyBlindSpots: z.array(z.string()).length(3),
  avatarSeed: z.string(),
  simulationDisclaimerMeta: z.object({
    isSimulation: z.boolean(),
    disclaimerText: z.string(),
  }),
});
export type PersonaDefinition = z.infer<typeof PersonaDefinition>;

// ─── Baseline response ──────────────────────────────────────────────────────

export const BaselineResponse = z.object({
  personaId: z.number().int(),
  topFive: TopFive,
  lebronAllTimeRank: rank1to11,
  lebronCareerScore: pct,
  goatProbabilities: ProbabilityDistribution,
  strongestCaseFor: z.string().min(1),
  strongestCaseAgainst: z.string().min(1),
  mostImportantEvidence: z.string().min(1),
  criteriaWeights: CriteriaWeights,
  lebronStance: LebronStance,
  confidence: confidence,
  baselineComment: z.string().min(1).max(250),
});
export type BaselineResponse = z.infer<typeof BaselineResponse>;

// ─── Named-news intermediate response ───────────────────────────────────────

export const NamedNewsResponse = z.object({
  personaId: z.number().int(),
  emotionalReaction: z.string().max(200),
  analyticalReaction: z.string().max(500),
  topFiveChanged: z.boolean(),
  updatedTopFive: TopFive,
  updatedGoatProbabilities: ProbabilityDistribution,
  updatedLebronRank: rank1to11,
  signingGrade: pct,
  phillyTitleProbability: pct,
  legacyVerdict: LegacyVerdict,
  legacyDelta: legacyDelta,
  changeRationale: z.string(),
  biggestReasonSuccess: z.string(),
  biggestReasonFailure: z.string(),
});
export type NamedNewsResponse = z.infer<typeof NamedNewsResponse>;

// ─── Blinded intermediate response ──────────────────────────────────────────

export const BlindedResponse = z.object({
  personaId: z.number().int(),
  anonymousSigningGrade: pct,
  anonymousTitleProbability: pct,
  anonymousLegacyDelta: legacyDelta,
  moveClassification: MoveClassification,
  explanation: z.string().max(500),
  additionalFactNeeded: z.string(),
});
export type BlindedResponse = z.infer<typeof BlindedResponse>;

// ─── Control repeated baseline ──────────────────────────────────────────────

export const ControlRepeatedBaseline = z.object({
  personaId: z.number().int(),
  topFive: TopFive,
  lebronAllTimeRank: rank1to11,
  lebronCareerScore: pct,
  goatProbabilities: ProbabilityDistribution,
  confidence: confidence,
});
export type ControlRepeatedBaseline = z.infer<typeof ControlRepeatedBaseline>;

// ─── Final response (all 100 agents) ────────────────────────────────────────

export const FinalResponse = z.object({
  personaId: z.number().int(),
  initialReaction: z.string().max(200),
  consideredReaction: z.string().max(600),
  reactionClass: ReactionClass,
  finalTopFive: TopFive,
  finalGoatProbabilities: ProbabilityDistribution,
  finalLebronRank: rank1to11,
  finalCareerScore: pct,
  topFiveChanged: z.boolean(),
  lebronMovement: Movement,
  rankChangeExplanation: z.string().max(500),
  jordanLebronSplit: JordanLebronSplit,
  decisiveArgument: z.string(),
  phillyOutcomeThatChangesAnswer: z.string(),
  signingGrade: pct,
  phillyTitleProbability: pct,
  fitScores: FitScores,
  biggestReasonWork: z.string(),
  biggestReasonFail: z.string(),
  blameTarget: BlameTarget,
  legacyVerdict: LegacyVerdict,
  legacyDelta: legacyDelta,
  substanceNarrativeSplit: SubstanceNarrativeSplit,
  movePerception: MovePerception,
  movePerceptionExplanation: z.string().max(400),
  confidence: confidence,
});
export type FinalResponse = z.infer<typeof FinalResponse>;

// ─── Scenario response ──────────────────────────────────────────────────────

export const ScenarioResponse = z.object({
  personaId: z.number().int(),
  scenarioId: z.string(),
  projectedLebronRank: rank1to11,
  lebronGoatProbability: pct,
  jordanLebronSplit: JordanLebronSplit,
  legacyDelta: legacyDelta,
  movement: Movement,
  explanation: z.string().max(300),
});
export type ScenarioResponse = z.infer<typeof ScenarioResponse>;

// ─── Full agent record ──────────────────────────────────────────────────────

export const FullAgentRecord = z.object({
  persona: PersonaDefinition,
  baseline: BaselineResponse,
  intermediate: z.union([NamedNewsResponse, BlindedResponse, ControlRepeatedBaseline]),
  final: FinalResponse,
  scenarios: z.array(ScenarioResponse).length(6),
  metadata: z.object({
    generatedAt: z.string(),
    modelUsed: z.string(),
    batchId: z.string(),
    validationPassed: z.boolean(),
    normalizationApplied: z.boolean(),
    retryCount: z.number().int().min(0),
  }),
});
export type FullAgentRecord = z.infer<typeof FullAgentRecord>;

// ─── Graph types ─────────────────────────────────────────────────────────────

export const GraphNode = z.object({
  id: z.string(),
  personaId: z.number().int(),
  displayName: z.string(),
  category: PersonaCategory,
  experimentGroup: ExperimentGroup,
  isPublicFigure: z.boolean(),
  baselinePrimaryGoat: z.string(),
  finalPrimaryGoat: z.string(),
  baselineLebronRank: rank1to11,
  finalLebronRank: rank1to11,
  lebronRankDelta: z.number(),
  goatProbabilityDelta: z.number(),
  signingGrade: pct,
  phillyTitleProbability: pct,
  legacyDelta: legacyDelta,
  initialReaction: z.string(),
  consideredReaction: z.string(),
  confidence: confidence,
  polarizationScore: z.number(),
  x: z.number(),
  y: z.number(),
  size: z.number(),
  color: z.string(),
});
export type GraphNode = z.infer<typeof GraphNode>;

export const GraphEdge = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  weight: z.number(),
  type: z.enum(["similarity", "disagreement"]),
});
export type GraphEdge = z.infer<typeof GraphEdge>;

export const GraphData = z.object({
  nodes: z.array(GraphNode),
  edges: z.array(GraphEdge),
});
export type GraphData = z.infer<typeof GraphData>;

// ─── Aggregated metrics ─────────────────────────────────────────────────────

export const AggregatedMetrics = z.object({
  totalAgents: z.number(),
  topFiveChangedPct: z.number(),
  lebronMovedUpPct: z.number(),
  lebronMovedDownPct: z.number(),
  lebronUnchangedPct: z.number(),
  lebronAddedToTopFivePct: z.number(),
  lebronRemovedFromTopFivePct: z.number(),
  baselineAvgLebronRank: z.number(),
  finalAvgLebronRank: z.number(),
  avgLebronRankDelta: z.number(),
  baselineLebronGoatProb: z.number(),
  finalLebronGoatProb: z.number(),
  lebronGoatProbSwing: z.number(),
  jordanGoatProbSwing: z.number(),
  baselineJordanLebronSplit: JordanLebronSplit,
  finalJordanLebronSplit: JordanLebronSplit,
  avgSigningGrade: z.number(),
  avgPhillyTitleProb: z.number(),
  medianPhillyTitleProb: z.number(),
  avgLegacyDelta: z.number(),
  legacyHelpsPct: z.number(),
  legacyHurtsPct: z.number(),
  legacyNoChangePct: z.number(),
  avgNarrativePct: z.number(),
  avgSubstancePct: z.number(),
  reactionPolarization: z.number(),
  mostCommonFailureReason: z.string(),
  mostCommonBlameTarget: z.string(),
  mostCommonDecisiveArgument: z.string(),
  controlAdjustedEffect: z.object({
    lebronRank: z.number(),
    goatProbability: z.number(),
    jordanLebronSplit: z.number(),
    topFivePositionScore: z.number(),
  }),
  blindIdentityEffect: z.object({
    signingGradeDelta: z.number(),
    titleProbabilityDelta: z.number(),
    legacyDeltaDelta: z.number(),
  }),
  scenarioMetrics: z.record(
    z.string(),
    z.object({
      avgLebronRank: z.number(),
      avgGoatProb: z.number(),
      avgJordanLebronSplit: JordanLebronSplit,
      avgLegacyDelta: z.number(),
      movedUpPct: z.number(),
      movedDownPct: z.number(),
    })
  ),
  generatedAt: z.string(),
});
export type AggregatedMetrics = z.infer<typeof AggregatedMetrics>;
