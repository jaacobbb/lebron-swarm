/**
 * Data loading utilities.
 * Loads pre-generated JSON files from public/data.
 */

import type {
  AggregatedMetrics,
  GraphData,
  PersonaDefinition,
  BaselineResponse,
  FinalResponse,
  NamedNewsResponse,
  BlindedResponse,
  ControlRepeatedBaseline,
  ScenarioResponse,
} from "./schemas";

export interface FullPersonaRecord {
  persona: PersonaDefinition;
  baseline: BaselineResponse;
  intermediate: NamedNewsResponse | BlindedResponse | ControlRepeatedBaseline;
  final: FinalResponse;
  scenarios: ScenarioResponse[];
}

// Server-side data loading from filesystem
import { readFileSync } from "fs";
import { join } from "path";

function loadJSON<T>(filename: string): T {
  const filePath = join(process.cwd(), "public", "data", filename);
  const data = readFileSync(filePath, "utf-8");
  return JSON.parse(data) as T;
}

export function loadPersonas(): PersonaDefinition[] {
  return loadJSON<PersonaDefinition[]>("personas.json");
}

export function loadResponses(): FullPersonaRecord[] {
  return loadJSON<FullPersonaRecord[]>("responses.json");
}

export function loadMetrics(): AggregatedMetrics {
  return loadJSON<AggregatedMetrics>("metrics.json");
}

export function loadGraph(): GraphData {
  return loadJSON<GraphData>("graph.json");
}

export function loadPersonaBySlug(slug: string): FullPersonaRecord | null {
  const responses = loadResponses();
  return responses.find((r) => r.persona.slug === slug) || null;
}

export function getAllSlugs(): string[] {
  const personas = loadPersonas();
  return personas.map((p) => p.slug);
}
