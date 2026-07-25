/**
 * Normalization utilities for ensuring probability distributions sum to 100.
 */

export function normalizeTo100(values: Record<string, number>): Record<string, number> {
  const sum = Object.values(values).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 100) <= 0.5) {
    // Close enough - adjust the largest value
    const diff = 100 - sum;
    const entries = Object.entries(values);
    const maxEntry = entries.reduce((a, b) => (a[1] >= b[1] ? a : b));
    return {
      ...values,
      [maxEntry[0]]: Math.round((maxEntry[1] + diff) * 10) / 10,
    };
  }
  // Scale all values
  const factor = 100 / sum;
  const scaled = Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, Math.round(v * factor * 10) / 10])
  );
  // Fix rounding error on largest
  const newSum = Object.values(scaled).reduce((a, b) => a + b, 0);
  const diff = 100 - newSum;
  const entries = Object.entries(scaled);
  const maxEntry = entries.reduce((a, b) => (a[1] >= b[1] ? a : b));
  scaled[maxEntry[0]] = Math.round((scaled[maxEntry[0]] + diff) * 10) / 10;
  return scaled;
}

export function normalizeJordanLebronSplit(mj: number, lj: number): { michaelJordan: number; lebronJames: number } {
  const sum = mj + lj;
  if (Math.abs(sum - 100) <= 0.5) {
    return { michaelJordan: Math.round((mj + (100 - sum)) * 10) / 10, lebronJames: Math.round(lj * 10) / 10 };
  }
  const factor = 100 / sum;
  const mjNorm = Math.round(mj * factor * 10) / 10;
  return { michaelJordan: mjNorm, lebronJames: Math.round((100 - mjNorm) * 10) / 10 };
}
