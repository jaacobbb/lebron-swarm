# LEGACY//SHIFT

**100 simulated basketball minds. One headline. A measurable rewrite of history.**

An interactive web experiment measuring how the news that LeBron James is joining the Philadelphia 76ers changes simulated basketball personalities' opinions about the GOAT debate, historical rankings, and LeBron's legacy.

## Disclosure

Public-figure nodes are AI-generated perspective simulations based on broad, publicly associated basketball viewpoints. They are **not** quotes, endorsements, or authentic statements from the people named. This is an interactive simulation and creative experiment, not a scientific survey.

## Experiment Design

1. **Baseline** — 100 personas rank the greatest NBA players, rate LeBron, allocate GOAT probabilities (July 23, 2026 knowledge cutoff)
2. **Intervention** — 60 see the real news, 20 see an anonymized version, 20 control agents see nothing
3. **Universal Reveal** — All 100 get the full news. Final rankings, legacy verdicts, and 6 Philadelphia outcome scenarios collected

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:e2e` | Run e2e tests (Playwright) |
| `npm run verify` | Lint + build + unit tests |
| `npm run generate:experiment` | Regenerate dataset from batches |
| `npm run validate` | Validate dataset |

## Dataset Regeneration

The initial dataset is pre-generated and committed. To regenerate using the Anthropic API:

```bash
# Set environment variables (see .env.example)
export ANTHROPIC_API_KEY=your_key
npm run generate:experiment
```

## Environment Variables

See `.env.example`:
- `ANTHROPIC_API_KEY` — For API-based regeneration (optional)
- `ANTHROPIC_MODEL` — Model to use for generation (optional)
- `EXPERIMENT_CONCURRENCY` — Parallel generation limit (default: 5)
- `NEXT_PUBLIC_CREATOR_NAME` — Creator attribution in footer

## File Structure

```
app/                    # Next.js App Router pages
  network/              # Interactive personality network
  reactions/            # Dashboard with charts and explorer
  story/                # Video-ready story mode
  methodology/          # Methods, disclosures, downloads
  personas/[slug]/      # Individual persona detail pages

components/             # React components
data/definitions/       # Persona definitions, event context
data/raw/batches/       # Raw generation batches
lib/experiment/         # Schemas, metrics, graph, data loading
public/data/            # Static data files (JSON, CSV)
tests/                  # Unit and e2e tests
```

## Methodology Summary

- 100 AI-generated personas with distinct basketball evaluation frameworks
- Three-phase experiment with named-news (60), blinded (20), and control (20) groups
- Control-adjusted narrative effect removes test-retest drift
- Blinded identity effect measures how knowing it's LeBron changes evaluation
- Six Philadelphia outcome scenarios from championship to injury

## Known Limitations

- LLM agents are not representative polling samples
- Measures model-mediated narrative behavior, not real public opinion
- Repeated model calls can drift (control group quantifies this)
- Persona priors shape responses — different priors would yield different distributions

## Recording Story Mode

- **16:9**: Navigate to `/story` at 1920x1080 or 1440x810
- **9:16**: Navigate to `/story?aspect=vertical`
- **Clean mode**: Add `?clean=1` to hide controls
- **Controls**: Arrow keys, Space (play/pause), F (fullscreen), H (hide controls)

## Deployment

```bash
npx vercel
```

No database required. The app is fully static.
