"use client";

import { useState, useMemo, useCallback } from "react";
import { Navigation } from "@/components/layout/Navigation";
import { SimulationBadge } from "@/components/ui/SimulationBadge";
import { PersonaAvatar } from "@/components/ui/PersonaAvatar";
import { CATEGORY_LABELS, GROUP_LABELS } from "@/lib/constants/colors";
import { formatDelta } from "@/lib/formatting";
import type { GraphData } from "@/lib/experiment/schemas";
import type { FullPersonaRecord } from "@/lib/experiment/data";
import {
  Search,
  X,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

const NetworkGraph = dynamic(
  () => import("./NetworkGraph").then((m) => m.NetworkGraph),
  { ssr: false, loading: () => <div className="flex-1 bg-[--bg] flex items-center justify-center"><p className="text-[--text-muted] font-mono text-sm">Loading network...</p></div> }
);

interface NetworkClientProps {
  graph: GraphData;
  responses: FullPersonaRecord[];
}

export function NetworkClient({ graph, responses }: NetworkClientProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const [edgeType, setEdgeType] = useState<"similarity" | "disagreement">("similarity");
  const [showBefore, setShowBefore] = useState(false);

  const personaMap = useMemo(
    () => new Map(responses.map((r) => [r.persona.slug, r])),
    [responses]
  );

  const selectedPersona = selectedNode ? personaMap.get(selectedNode) : null;

  const filteredNodes = useMemo(() => {
    let nodes = graph.nodes;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      nodes = nodes.filter(
        (n) =>
          n.displayName.toLowerCase().includes(q) ||
          n.category.toLowerCase().includes(q)
      );
    }
    if (categoryFilter) {
      nodes = nodes.filter((n) => n.category === categoryFilter);
    }
    if (groupFilter) {
      nodes = nodes.filter((n) => n.experimentGroup === groupFilter);
    }
    return new Set(nodes.map((n) => n.id));
  }, [graph.nodes, searchQuery, categoryFilter, groupFilter]);

  const handleNodeClick = useCallback((nodeId: string) => {
    setSelectedNode(nodeId);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[--bg]">
      <Navigation />

      <div className="flex-1 flex pt-14 overflow-hidden">
        {/* Left filter rail */}
        <div className="w-56 shrink-0 border-r border-[--border] bg-[--bg-light] p-3 overflow-y-auto hidden md:block">
          <div className="relative mb-4">
            <Search className="absolute left-2 top-2 w-3.5 h-3.5 text-[--text-dim]" />
            <input
              type="text"
              placeholder="Search personas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-7 pr-2 py-1.5 bg-[--bg-card] border border-[--border] rounded text-xs text-[--text] placeholder:text-[--text-dim] focus:outline-none focus:border-[--cyan]"
            />
          </div>

          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              Category
            </p>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() =>
                  setCategoryFilter(categoryFilter === key ? null : key)
                }
                className={`block w-full text-left text-[11px] px-2 py-1 rounded mb-0.5 transition-colors ${
                  categoryFilter === key
                    ? "bg-[--cyan-glow] text-[--cyan]"
                    : "text-[--text-muted] hover:bg-[--bg-card]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              Experiment Group
            </p>
            {Object.entries(GROUP_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() =>
                  setGroupFilter(groupFilter === key ? null : key)
                }
                className={`block w-full text-left text-[11px] px-2 py-1 rounded mb-0.5 transition-colors ${
                  groupFilter === key
                    ? "bg-[--violet-glow] text-[--violet]"
                    : "text-[--text-muted] hover:bg-[--bg-card]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              Edge Mode
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => setEdgeType("similarity")}
                className={`flex-1 text-[10px] py-1 rounded ${
                  edgeType === "similarity"
                    ? "bg-[--cyan-glow] text-[--cyan]"
                    : "text-[--text-dim] bg-[--bg-card]"
                }`}
              >
                Similar
              </button>
              <button
                onClick={() => setEdgeType("disagreement")}
                className={`flex-1 text-[10px] py-1 rounded ${
                  edgeType === "disagreement"
                    ? "bg-[--negative-glow] text-[--negative]"
                    : "text-[--text-dim] bg-[--bg-card]"
                }`}
              >
                Disagree
              </button>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              State
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => setShowBefore(false)}
                className={`flex-1 text-[10px] py-1 rounded ${
                  !showBefore
                    ? "bg-[--violet-glow] text-[--violet]"
                    : "text-[--text-dim] bg-[--bg-card]"
                }`}
              >
                After
              </button>
              <button
                onClick={() => setShowBefore(true)}
                className={`flex-1 text-[10px] py-1 rounded ${
                  showBefore
                    ? "bg-[--gold-glow] text-[--gold]"
                    : "text-[--text-dim] bg-[--bg-card]"
                }`}
              >
                Before
              </button>
            </div>
          </div>

          {/* Legend */}
          <div>
            <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-2">
              Legend
            </p>
            <div className="space-y-1 text-[10px]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[--cyan]" />
                <span className="text-[--text-muted]">Public Figure</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[--violet]" />
                <span className="text-[--text-muted]">Fan Archetype</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[--gold]" />
                <span className="text-[--text-muted]">Basketball Role</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[--positive]" />
                <span className="text-[--text-muted]">Cultural</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[--negative]" />
                <span className="text-[--text-muted]">Adversarial</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="w-3 h-0.5 bg-[--text-dim]" />
                <span className="text-[--text-muted]">
                  {edgeType === "similarity" ? "Similar views" : "Opposing views"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-[--positive]" />
                <span className="text-[--text-muted]">LeBron moved up</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-[--negative]" />
                <span className="text-[--text-muted]">LeBron moved down</span>
              </div>
            </div>
          </div>
        </div>

        {/* Graph area */}
        <div className="flex-1 relative">
          <NetworkGraph
            graph={graph}
            filteredNodes={filteredNodes}
            edgeType={edgeType}
            selectedNode={selectedNode}
            onNodeClick={handleNodeClick}
            personaMap={personaMap}
          />
        </div>

        {/* Right detail drawer */}
        {selectedPersona && (
          <div className="w-80 shrink-0 border-l border-[--border] bg-[--bg-light] overflow-y-auto">
            <div className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <PersonaAvatar
                    seed={selectedPersona.persona.avatarSeed}
                    name={selectedPersona.persona.displayName}
                    category={selectedPersona.persona.category}
                    movement={selectedPersona.final.lebronMovement}
                  />
                  <div>
                    <h3 className="font-semibold text-sm">
                      {selectedPersona.persona.displayName}
                    </h3>
                    <p className="text-[10px] text-[--text-dim]">
                      {CATEGORY_LABELS[selectedPersona.persona.category]}
                    </p>
                    <p className="text-[10px] text-[--text-dim]">
                      {GROUP_LABELS[selectedPersona.persona.experimentGroup]}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-[--text-dim] hover:text-[--text]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedPersona.persona.isPublicFigure && (
                <SimulationBadge className="mb-4" />
              )}

              {/* Initial Reaction */}
              <div className="mb-4">
                <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-1">
                  Initial Reaction
                </p>
                <p className="text-xs text-[--text-muted] italic">
                  &ldquo;{selectedPersona.final.initialReaction}&rdquo;
                </p>
              </div>

              {/* Considered Reaction */}
              <div className="mb-4">
                <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-1">
                  Considered Analysis
                </p>
                <p className="text-xs text-[--text-muted]">
                  {selectedPersona.final.consideredReaction}
                </p>
              </div>

              {/* Before / After comparison */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-[--bg-card] rounded p-2">
                  <p className="text-[9px] text-[--text-dim] font-mono mb-1">BEFORE</p>
                  <p className="text-lg font-bold font-mono text-[--gold]">
                    #{selectedPersona.baseline.lebronAllTimeRank}
                  </p>
                  <p className="text-[10px] text-[--text-dim]">LeBron Rank</p>
                </div>
                <div className="bg-[--bg-card] rounded p-2">
                  <p className="text-[9px] text-[--text-dim] font-mono mb-1">AFTER</p>
                  <p className="text-lg font-bold font-mono text-[--cyan]">
                    #{selectedPersona.final.finalLebronRank}
                  </p>
                  <p className="text-[10px] text-[--text-dim]">LeBron Rank</p>
                </div>
              </div>

              {/* Key metrics */}
              <div className="space-y-2 mb-4">
                {[
                  { label: "Signing Grade", value: `${selectedPersona.final.signingGrade}/100` },
                  { label: "Title Probability", value: `${selectedPersona.final.phillyTitleProbability}%` },
                  { label: "Legacy Delta", value: formatDelta(selectedPersona.final.legacyDelta) },
                  { label: "Jordan-LeBron", value: `${selectedPersona.final.jordanLebronSplit.michaelJordan}-${selectedPersona.final.jordanLebronSplit.lebronJames}` },
                  { label: "Confidence", value: `${selectedPersona.final.confidence}%` },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="flex justify-between text-[11px]"
                  >
                    <span className="text-[--text-dim]">{m.label}</span>
                    <span className="font-mono text-[--text]">{m.value}</span>
                  </div>
                ))}
              </div>

              {/* Baseline Top 5 */}
              <div className="mb-4">
                <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-1">
                  Baseline Top 5
                </p>
                <ol className="text-[11px] space-y-0.5">
                  {selectedPersona.baseline.topFive.map((p) => (
                    <li key={p.rank} className="flex gap-2">
                      <span className="text-[--cyan] font-mono w-4">{p.rank}.</span>
                      <span className="text-[--text-muted]">{p.player}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Final Top 5 */}
              <div className="mb-4">
                <p className="text-[9px] uppercase tracking-wider text-[--text-dim] font-mono mb-1">
                  Final Top 5
                </p>
                <ol className="text-[11px] space-y-0.5">
                  {selectedPersona.final.finalTopFive.map((p) => (
                    <li key={p.rank} className="flex gap-2">
                      <span className="text-[--violet] font-mono w-4">{p.rank}.</span>
                      <span className="text-[--text-muted]">{p.player}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <Link
                href={`/personas/${selectedPersona.persona.slug}`}
                className="flex items-center justify-center gap-2 w-full py-2 text-xs font-medium text-[--cyan] border border-[--cyan]/30 rounded hover:bg-[--cyan-glow] transition-colors"
              >
                Full Analysis
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
