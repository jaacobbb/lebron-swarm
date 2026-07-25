export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatDelta(value: number): string {
  if (value > 0) return `+${value.toFixed(1)}`;
  return value.toFixed(1);
}

export function formatRank(rank: number): string {
  if (rank === 11) return "Outside Top 10";
  const suffixes: Record<number, string> = { 1: "st", 2: "nd", 3: "rd" };
  return `${rank}${suffixes[rank] || "th"}`;
}

export function formatSigningGrade(grade: number): string {
  if (grade >= 90) return "A+";
  if (grade >= 85) return "A";
  if (grade >= 80) return "A-";
  if (grade >= 75) return "B+";
  if (grade >= 70) return "B";
  if (grade >= 65) return "B-";
  if (grade >= 60) return "C+";
  if (grade >= 55) return "C";
  if (grade >= 50) return "C-";
  if (grade >= 45) return "D+";
  if (grade >= 40) return "D";
  if (grade >= 35) return "D-";
  return "F";
}

export function movementToLabel(m: string): string {
  if (m === "up") return "Moved Up";
  if (m === "down") return "Moved Down";
  return "Unchanged";
}

export function movementToColor(m: string): string {
  if (m === "up") return "text-green-400";
  if (m === "down") return "text-red-400";
  return "text-gray-400";
}

export function legacyVerdictToLabel(v: string): string {
  if (v === "helps") return "Helps Legacy";
  if (v === "hurts") return "Hurts Legacy";
  return "No Change";
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + "...";
}
