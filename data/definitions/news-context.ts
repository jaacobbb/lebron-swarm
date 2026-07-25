export const EVENT_CONTEXT = {
  eventDate: "2026-07-24",
  baselineDate: "2026-07-23",
  headline: "LeBron James Joins the Philadelphia 76ers",
  summary:
    "LeBron James announced he is joining the Philadelphia 76ers, describing it as his 'last decision' and the final chapter of his career.",
  details: {
    playerAge: 41,
    seasonNumber: 24,
    seasonLabel: "record-extending 24th NBA season",
    contractTerms: "two years and $8 million, including a player option",
    contractDisclaimer:
      "Contract terms have been reported but not officially confirmed by the team.",
    championshipsWon: 4,
    championshipsPursuing: 5,
    lastPhillyTitle: 1983,
    phillyTitleDrought: "Philadelphia has not won an NBA championship since 1983.",
    phillyCore: [
      "Joel Embiid",
      "Tyrese Maxey",
      "Jaylen Brown",
      "VJ Edgecombe",
    ],
    framing: {
      intendedFinalStop:
        "What he described as his last decision and his intended final NBA stop",
      notAbsolutePromise:
        "LeBron has described this as the final chapter of his career, though no absolute or legally binding retirement promise has been made.",
    },
  },
  namedNewsPrompt: `Breaking News — July 24, 2026: LeBron James has announced he is joining the Philadelphia 76ers in what he described as his "last decision." At 41 years old, entering his record-extending 24th NBA season, LeBron is pursuing a fifth championship. The reported deal is two years and $8 million, including a player option. Philadelphia's core includes Joel Embiid, Tyrese Maxey, Jaylen Brown, and VJ Edgecombe. Philadelphia has not won an NBA championship since 1983.`,
  blindedNewsPrompt: `A 41-year-old all-time scoring leader and four-time champion is joining an Eastern Conference contender for what he describes as the final chapter of his career. The team includes an MVP-level center, a high-level lead guard, an established two-way wing, and a promising young guard. The veteran is accepting a heavily discounted contract to pursue another title. Evaluate "Player X" and "Team X" without guessing or naming the identities.`,
  scenarios: [
    {
      id: "scenario_a",
      label: "Championship + LeBron Finals MVP",
      description:
        "Philadelphia wins the championship and LeBron is Finals MVP.",
    },
    {
      id: "scenario_b",
      label: "Championship + Embiid Finals MVP",
      description:
        "Philadelphia wins the championship and Joel Embiid is Finals MVP. LeBron is an important contributor but clearly not the best player in the Finals.",
    },
    {
      id: "scenario_c",
      label: "Championship + Teammate Finals MVP",
      description:
        "Philadelphia wins the championship and Tyrese Maxey, Jaylen Brown, or another teammate wins Finals MVP.",
    },
    {
      id: "scenario_d",
      label: "Finals Loss, Strong LeBron",
      description:
        "Philadelphia reaches the NBA Finals and loses. LeBron plays very well and is not the primary reason for the defeat.",
    },
    {
      id: "scenario_e",
      label: "Healthy Early Playoff Exit",
      description:
        "Philadelphia is reasonably healthy but loses in the first or second round. LeBron is solid but not dominant.",
    },
    {
      id: "scenario_f",
      label: "Injury-Limited Season",
      description:
        "Injuries prevent the roster from having a meaningful championship run, making the basketball outcome difficult to evaluate.",
    },
  ],
  simulationDisclaimer:
    "Public-figure nodes are AI-generated perspective simulations based on broad, publicly associated basketball viewpoints. They are not quotes, endorsements, or authentic statements from the people named.",
  experimentDisclaimer:
    "This is an interactive simulation and creative experiment, not a scientific survey of basketball fans or a claim about the private opinions of named individuals.",
} as const;

export const SOURCE_METADATA = {
  note: "Event context based on reported news as of July 24, 2026. Sources listed by name without fabricated URLs.",
  sources: [
    {
      name: "Official Philadelphia 76ers announcement",
      type: "primary",
      date: "2026-07-24",
    },
    {
      name: "LeBron James public statement",
      type: "primary",
      date: "2026-07-24",
    },
    {
      name: "ESPN reporting",
      type: "major_sports_publication",
      date: "2026-07-24",
    },
    {
      name: "The Athletic reporting",
      type: "major_sports_publication",
      date: "2026-07-24",
    },
  ],
} as const;
