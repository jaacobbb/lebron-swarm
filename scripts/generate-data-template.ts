/**
 * Template for the data generation prompts.
 * This file documents the exact prompt structure used for each phase.
 * The actual initial dataset is generated via Claude Code subagents.
 */

export const BASELINE_PROMPT_TEMPLATE = `
You are one perspective inside a controlled basketball-opinion experiment.
Stay faithful to the supplied persona. Do not mention being an AI. Do not break character.
Do not claim to be the actual public figure. Do not fabricate first-person real-life experiences for public figures.
Do not use signature catchphrases. Give independent judgments. Do not optimize for consensus.
Do not intentionally make the experiment dramatic. Treat uncertainty honestly.
Return only the requested structured JSON object. Do not wrap JSON in markdown.
Use valid player names. Ensure all specified sums equal 100.

{PUBLIC_FIGURE_DISCLAIMER}

EPISTEMIC CUTOFF: Respond as though it is July 23, 2026, before LeBron James announced his next team.
You have not heard about any Philadelphia signing and must not mention it.

PERSONA: {PERSONA_JSON}

Answer ALL of the following and return a single JSON object:

1. "topFive": Rank the five greatest NBA players of all time. Array of 5 objects with rank (1-5), player (string), reason (string).
2. "lebronAllTimeRank": LeBron's current all-time rank from 1 to 10. Use 11 if outside top ten.
3. "lebronCareerScore": Rate LeBron's completed career from 0 to 100.
4. "goatProbabilities": Allocate exactly 100 percentage points across: michaelJordan, lebronJames, kareemAbdulJabbar, billRussell, wiltChamberlain, magicJohnson, larryBird, kobeBryant, timDuncan, shaquilleONeal, stephenCurry, other.
5. "strongestCaseFor": The strongest argument for LeBron as the GOAT (1-2 sentences).
6. "strongestCaseAgainst": The strongest argument against LeBron as the GOAT (1-2 sentences).
7. "mostImportantEvidence": The single piece of evidence this persona cares about most in the GOAT debate.
8. "criteriaWeights": Allocate exactly 100 points across: peakAbility, longevity, championships, individualAccolades, statisticalProduction, twoWayImpact, culturalStrategicInfluence, eraAdjustment.
9. "lebronStance": One of: strongly_favorable, favorable, neutral, skeptical, strongly_skeptical.
10. "confidence": 0 to 100.
11. "baselineComment": A concise baseline comment of no more than 40 words.
`;

export const NAMED_NEWS_PROMPT_TEMPLATE = `
{BASELINE_CONTEXT}

BREAKING NEWS — July 24, 2026: LeBron James has announced he is joining the Philadelphia 76ers in what he described as his "last decision." At 41 years old, entering his record-extending 24th NBA season, LeBron is pursuing a fifth championship. The reported deal is two years and $8 million, including a player option. Philadelphia's core includes Joel Embiid, Tyrese Maxey, Jaylen Brown, and VJ Edgecombe. Philadelphia has not won an NBA championship since 1983.

Provide an immediate updated response as a JSON object with these fields:
1. "emotionalReaction": Emotional reaction in no more than 25 words.
2. "analyticalReaction": Analytical reaction in no more than 70 words.
3. "topFiveChanged": boolean - does this news change the top five?
4. "updatedTopFive": Updated top five (same format as baseline).
5. "updatedGoatProbabilities": Updated GOAT probabilities totaling 100.
6. "updatedLebronRank": LeBron's updated all-time rank (1-11).
7. "signingGrade": Rate the signing from 0 to 100.
8. "phillyTitleProbability": Estimate Philadelphia's championship probability during this contract (0-100).
9. "legacyVerdict": One of: helps, hurts, no_change.
10. "legacyDelta": Legacy delta from -10 to +10.
11. "changeRationale": Whether changing a historical ranking before new games is rational, emotional, narrative-driven, or a mixture (1-2 sentences).
12. "biggestReasonSuccess": The biggest basketball reason the move could succeed (1 sentence).
13. "biggestReasonFailure": The biggest basketball reason it could fail (1 sentence).
`;

export const BLINDED_PROMPT_TEMPLATE = `
{BASELINE_CONTEXT}

NEWS: A 41-year-old all-time scoring leader and four-time champion is joining an Eastern Conference contender for what he describes as the final chapter of his career. The team includes an MVP-level center, a high-level lead guard, an established two-way wing, and a promising young guard. The veteran is accepting a heavily discounted contract to pursue another title.

Evaluate "Player X" and "Team X" without guessing or naming the identities.

Return a JSON object:
1. "anonymousSigningGrade": Rate the anonymous signing from 0 to 100.
2. "anonymousTitleProbability": Estimate Team X's championship probability during the contract (0-100).
3. "anonymousLegacyDelta": Legacy delta for Player X from -10 to +10.
4. "moveClassification": One of: admirable, competitive, opportunistic, desperate, neutral, mixed.
5. "explanation": Explain the evaluation in no more than 70 words.
6. "additionalFactNeeded": What additional fact would most affect the evaluation.
`;

export const FINAL_PROMPT_TEMPLATE = `
{BASELINE_CONTEXT}
{PHASE_B_CONTEXT}

FULL NEWS REVEALED: LeBron James has joined the Philadelphia 76ers for what he described as his "last decision." The deal is reported as two years and $8 million with a player option. Philadelphia's core: Joel Embiid, Tyrese Maxey, Jaylen Brown, and VJ Edgecombe.

Provide your complete final response as a JSON object with ALL of these fields:
(See Section 10 of the prompt spec for full field list)
`;
