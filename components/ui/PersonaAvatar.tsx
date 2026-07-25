"use client";

import { cn } from "@/lib/utils";
import { CATEGORY_COLORS } from "@/lib/constants/colors";

interface PersonaAvatarProps {
  seed: string;
  name: string;
  category: string;
  size?: "sm" | "md" | "lg";
  movement?: "up" | "down" | "unchanged";
  className?: string;
}

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

const sizes = {
  sm: "w-8 h-8 text-[10px]",
  md: "w-12 h-12 text-sm",
  lg: "w-16 h-16 text-lg",
};

const ringColors = {
  up: "ring-[--positive]",
  down: "ring-[--negative]",
  unchanged: "ring-[--text-dim]",
};

export function PersonaAvatar({
  seed,
  name,
  category,
  size = "md",
  movement,
  className,
}: PersonaAvatarProps) {
  const hash = hashSeed(seed);
  const catColor = CATEGORY_COLORS[category] || "hsl(220, 15%, 50%)";
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Generate a geometric pattern based on the seed
  const pattern = hash % 4;
  const rotation = (hash % 6) * 60;

  return (
    <div
      className={cn(
        "relative rounded-full flex items-center justify-center font-mono font-bold",
        sizes[size],
        movement && `ring-2 ${ringColors[movement]}`,
        className
      )}
      style={{
        background: `linear-gradient(${rotation}deg, ${catColor}22, ${catColor}44)`,
        color: catColor,
      }}
      title={name}
    >
      {/* Geometric accent */}
      <div
        className="absolute inset-0 rounded-full opacity-20"
        style={{
          background:
            pattern === 0
              ? `radial-gradient(circle at 30% 30%, ${catColor}, transparent)`
              : pattern === 1
              ? `conic-gradient(from ${rotation}deg, ${catColor}22, ${catColor}44, ${catColor}22)`
              : pattern === 2
              ? `linear-gradient(${rotation + 45}deg, ${catColor}33, transparent)`
              : `radial-gradient(ellipse at 70% 70%, ${catColor}, transparent)`,
        }}
      />
      <span className="relative z-10">{initials}</span>
    </div>
  );
}
