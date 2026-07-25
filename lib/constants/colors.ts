export const COLORS = {
  bg: "hsl(222, 30%, 6%)",
  bgLight: "hsl(222, 25%, 10%)",
  bgCard: "hsl(222, 25%, 12%)",
  bgCardHover: "hsl(222, 25%, 15%)",
  border: "hsl(222, 20%, 18%)",
  borderLight: "hsl(222, 20%, 25%)",
  text: "hsl(220, 20%, 92%)",
  textMuted: "hsl(220, 15%, 55%)",
  textDim: "hsl(220, 15%, 40%)",
  cyan: "hsl(185, 90%, 55%)",
  cyanGlow: "hsl(185, 90%, 55%, 0.3)",
  violet: "hsl(265, 85%, 60%)",
  violetGlow: "hsl(265, 85%, 60%, 0.3)",
  gold: "hsl(42, 90%, 55%)",
  goldGlow: "hsl(42, 90%, 55%, 0.3)",
  positive: "hsl(145, 70%, 50%)",
  positiveGlow: "hsl(145, 70%, 50%, 0.3)",
  negative: "hsl(0, 75%, 55%)",
  negativeGlow: "hsl(0, 75%, 55%, 0.3)",
  neutral: "hsl(220, 15%, 50%)",
  // Category colors
  publicFigure: "hsl(185, 90%, 55%)",
  fanArchetype: "hsl(265, 85%, 60%)",
  basketballRole: "hsl(42, 90%, 55%)",
  culturalDemographic: "hsl(145, 70%, 50%)",
  adversarialEpistemic: "hsl(0, 75%, 55%)",
} as const;

export const CATEGORY_COLORS: Record<string, string> = {
  public_figure_simulation: COLORS.publicFigure,
  fan_archetype: COLORS.fanArchetype,
  basketball_role: COLORS.basketballRole,
  cultural_demographic: COLORS.culturalDemographic,
  adversarial_epistemic: COLORS.adversarialEpistemic,
};

export const CATEGORY_LABELS: Record<string, string> = {
  public_figure_simulation: "Public Figure Simulation",
  fan_archetype: "Fan Archetype",
  basketball_role: "Basketball & Analytical Role",
  cultural_demographic: "Cultural & Demographic",
  adversarial_epistemic: "Adversarial & Epistemic",
};

export const GROUP_LABELS: Record<string, string> = {
  named_news: "Named News",
  blinded_news: "Blinded News",
  control: "Control",
};
