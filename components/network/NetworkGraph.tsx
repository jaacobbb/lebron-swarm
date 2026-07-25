"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { GraphData } from "@/lib/experiment/schemas";
import type { FullPersonaRecord } from "@/lib/experiment/data";
import { CATEGORY_COLORS } from "@/lib/constants/colors";

interface NetworkGraphProps {
  graph: GraphData;
  filteredNodes: Set<string>;
  edgeType: "similarity" | "disagreement";
  selectedNode: string | null;
  onNodeClick: (nodeId: string) => void;
  personaMap: Map<string, FullPersonaRecord>;
}

interface NodePosition {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function NetworkGraph({
  graph,
  filteredNodes,
  edgeType,
  selectedNode,
  onNodeClick,
  personaMap,
}: NetworkGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; nodeId: string } | null>(null);
  const positionsRef = useRef<Map<string, NodePosition>>(new Map());
  const transformRef = useRef({ scale: 1, offsetX: 0, offsetY: 0 });
  const dragRef = useRef<{ dragging: boolean; lastX: number; lastY: number }>({
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Initialize positions from graph data
  useEffect(() => {
    const positions = new Map<string, NodePosition>();
    for (const node of graph.nodes) {
      positions.set(node.id, {
        x: node.x * 50,
        y: node.y * 50,
        vx: 0,
        vy: 0,
      });
    }
    positionsRef.current = positions;
  }, [graph.nodes]);

  // Simple force simulation
  useEffect(() => {
    const positions = positionsRef.current;
    const nodes = graph.nodes;
    const edges = graph.edges.filter((e) => e.type === edgeType);
    let running = true;
    let iteration = 0;

    function simulate() {
      if (!running || iteration > 200) return;
      iteration++;

      // Repulsion
      for (let i = 0; i < nodes.length; i++) {
        const posA = positions.get(nodes[i].id);
        if (!posA) continue;
        for (let j = i + 1; j < nodes.length; j++) {
          const posB = positions.get(nodes[j].id);
          if (!posB) continue;
          const dx = posA.x - posB.x;
          const dy = posA.y - posB.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 500 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          posA.vx += fx;
          posA.vy += fy;
          posB.vx -= fx;
          posB.vy -= fy;
        }
      }

      // Attraction along edges
      for (const edge of edges) {
        const posA = positions.get(edge.source);
        const posB = positions.get(edge.target);
        if (!posA || !posB) continue;
        const dx = posB.x - posA.x;
        const dy = posB.y - posA.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = dist * 0.01 * edge.weight;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        posA.vx += fx;
        posA.vy += fy;
        posB.vx -= fx;
        posB.vy -= fy;
      }

      // Center gravity
      for (const node of nodes) {
        const pos = positions.get(node.id);
        if (!pos) continue;
        pos.vx -= pos.x * 0.005;
        pos.vy -= pos.y * 0.005;
      }

      // Apply velocities with damping
      const damping = 0.85;
      for (const node of nodes) {
        const pos = positions.get(node.id);
        if (!pos) continue;
        pos.vx *= damping;
        pos.vy *= damping;
        pos.x += pos.vx;
        pos.y += pos.vy;
      }

      if (iteration < 200) {
        requestAnimationFrame(simulate);
      }
    }

    simulate();
    return () => { running = false; };
  }, [graph.nodes, graph.edges, edgeType]);

  // Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    function draw() {
      const rect = container!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = rect.width * dpr;
      canvas!.height = rect.height * dpr;
      canvas!.style.width = `${rect.width}px`;
      canvas!.style.height = `${rect.height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      const { scale, offsetX, offsetY } = transformRef.current;

      ctx!.clearRect(0, 0, w, h);
      ctx!.save();
      ctx!.translate(w / 2 + offsetX, h / 2 + offsetY);
      ctx!.scale(scale, scale);

      const positions = positionsRef.current;
      const edges = graph.edges.filter((e) => e.type === edgeType);

      // Draw edges
      for (const edge of edges) {
        const srcPos = positions.get(edge.source);
        const tgtPos = positions.get(edge.target);
        if (!srcPos || !tgtPos) continue;

        const srcVisible = filteredNodes.has(edge.source);
        const tgtVisible = filteredNodes.has(edge.target);
        if (!srcVisible && !tgtVisible) continue;

        ctx!.beginPath();
        ctx!.moveTo(srcPos.x, srcPos.y);
        ctx!.lineTo(tgtPos.x, tgtPos.y);
        const alpha = (srcVisible && tgtVisible) ? 0.15 : 0.05;
        ctx!.strokeStyle =
          edgeType === "similarity"
            ? `rgba(100, 180, 200, ${alpha})`
            : `rgba(200, 100, 100, ${alpha})`;
        ctx!.lineWidth = edge.weight * 1.5;
        ctx!.stroke();
      }

      // Draw nodes
      for (const node of graph.nodes) {
        const pos = positions.get(node.id);
        if (!pos) continue;
        const visible = filteredNodes.has(node.id);
        const isSelected = selectedNode === node.id;
        const isHovered = hoveredNode === node.id;
        const opacity = visible ? 1 : 0.15;

        const r = (node.size || 5) * (isSelected || isHovered ? 1.4 : 1);

        // Movement glow ring
        if (visible && node.legacyDelta !== 0) {
          ctx!.beginPath();
          ctx!.arc(pos.x, pos.y, r + 3, 0, Math.PI * 2);
          ctx!.strokeStyle =
            node.legacyDelta > 0
              ? `rgba(80, 200, 120, ${0.4 * opacity})`
              : `rgba(200, 80, 80, ${0.4 * opacity})`;
          ctx!.lineWidth = 1.5;
          ctx!.stroke();
        }

        // Node circle
        ctx!.beginPath();
        ctx!.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx!.fillStyle = node.color;
        ctx!.globalAlpha = opacity * (isSelected ? 1 : 0.8);
        ctx!.fill();
        ctx!.globalAlpha = 1;

        // Selection ring
        if (isSelected) {
          ctx!.beginPath();
          ctx!.arc(pos.x, pos.y, r + 5, 0, Math.PI * 2);
          ctx!.strokeStyle = "rgba(100, 220, 220, 0.8)";
          ctx!.lineWidth = 2;
          ctx!.stroke();
        }
      }

      ctx!.restore();
      animId = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animId);
  }, [graph, filteredNodes, edgeType, selectedNode, hoveredNode]);

  // Mouse interactions
  const getNodeAtPoint = useCallback(
    (clientX: number, clientY: number): string | null => {
      const container = containerRef.current;
      if (!container) return null;
      const rect = container.getBoundingClientRect();
      const { scale, offsetX, offsetY } = transformRef.current;
      const mx = (clientX - rect.left - rect.width / 2 - offsetX) / scale;
      const my = (clientY - rect.top - rect.height / 2 - offsetY) / scale;

      const positions = positionsRef.current;
      for (const node of graph.nodes) {
        const pos = positions.get(node.id);
        if (!pos) continue;
        const dx = pos.x - mx;
        const dy = pos.y - my;
        const r = (node.size || 5) * 1.5;
        if (dx * dx + dy * dy < r * r) {
          return node.id;
        }
      }
      return null;
    },
    [graph.nodes]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragRef.current.dragging) {
        transformRef.current.offsetX += e.clientX - dragRef.current.lastX;
        transformRef.current.offsetY += e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        return;
      }
      const nodeId = getNodeAtPoint(e.clientX, e.clientY);
      setHoveredNode(nodeId);
      if (nodeId) {
        setTooltip({ x: e.clientX, y: e.clientY, nodeId });
      } else {
        setTooltip(null);
      }
    },
    [getNodeAtPoint]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const nodeId = getNodeAtPoint(e.clientX, e.clientY);
      if (nodeId) {
        onNodeClick(nodeId);
      }
    },
    [getNodeAtPoint, onNodeClick]
  );

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    transformRef.current.scale = Math.max(
      0.2,
      Math.min(5, transformRef.current.scale * delta)
    );
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!getNodeAtPoint(e.clientX, e.clientY)) {
      dragRef.current = { dragging: true, lastX: e.clientX, lastY: e.clientY };
    }
  }, [getNodeAtPoint]);

  const handleMouseUp = useCallback(() => {
    dragRef.current.dragging = false;
  }, []);

  const tooltipNode = tooltip ? graph.nodes.find((n) => n.id === tooltip.nodeId) : null;
  const tooltipPersona = tooltip ? personaMap.get(tooltip.nodeId) : null;

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Tooltip */}
      {tooltipNode && tooltipPersona && tooltip && (
        <div
          className="fixed z-50 pointer-events-none glass rounded-lg p-3 max-w-64 shadow-xl"
          style={{
            left: Math.min(tooltip.x + 12, window.innerWidth - 280),
            top: tooltip.y + 12,
          }}
        >
          <p className="text-xs font-semibold mb-1">
            {tooltipNode.displayName}
          </p>
          {tooltipPersona.persona.isPublicFigure && (
            <p className="text-[9px] text-amber-400 font-mono mb-1">
              AI SIMULATION — NOT AN ACTUAL QUOTE
            </p>
          )}
          <p className="text-[10px] text-[--text-dim] mb-2">
            {CATEGORY_COLORS[tooltipNode.category] ? CATEGORY_LABELS_LOCAL[tooltipNode.category] : tooltipNode.category}
            {" · "}
            {tooltipNode.experimentGroup.replace("_", " ")}
          </p>
          <p className="text-[10px] text-[--text-muted] italic mb-2">
            &ldquo;{tooltipNode.initialReaction}&rdquo;
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
            <span className="text-[--text-dim]">Baseline Rank</span>
            <span className="font-mono text-[--gold]">#{tooltipNode.baselineLebronRank}</span>
            <span className="text-[--text-dim]">Final Rank</span>
            <span className="font-mono text-[--cyan]">#{tooltipNode.finalLebronRank}</span>
            <span className="text-[--text-dim]">Legacy Delta</span>
            <span className={`font-mono ${tooltipNode.legacyDelta > 0 ? "text-[--positive]" : tooltipNode.legacyDelta < 0 ? "text-[--negative]" : "text-[--text-dim]"}`}>
              {tooltipNode.legacyDelta > 0 ? "+" : ""}{tooltipNode.legacyDelta}
            </span>
          </div>
          <p className="text-[9px] text-[--text-dim] mt-2">Click for full analysis</p>
        </div>
      )}
    </div>
  );
}

const CATEGORY_LABELS_LOCAL: Record<string, string> = {
  public_figure_simulation: "Public Figure Simulation",
  fan_archetype: "Fan Archetype",
  basketball_role: "Basketball Role",
  cultural_demographic: "Cultural & Demographic",
  adversarial_epistemic: "Adversarial & Epistemic",
};
