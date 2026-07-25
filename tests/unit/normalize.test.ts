import { describe, it, expect } from "vitest";
import { normalizeTo100, normalizeJordanLebronSplit } from "@/lib/experiment/normalize";

describe("normalizeTo100", () => {
  it("returns unchanged when sum is exactly 100", () => {
    const input = { a: 50, b: 30, c: 20 };
    const result = normalizeTo100(input);
    expect(Object.values(result).reduce((a, b) => a + b, 0)).toBeCloseTo(100);
  });

  it("adjusts when sum is within 0.5 of 100", () => {
    const input = { a: 50, b: 30, c: 19.8 };
    const result = normalizeTo100(input);
    expect(Object.values(result).reduce((a, b) => a + b, 0)).toBeCloseTo(100);
  });

  it("scales when sum is far from 100", () => {
    const input = { a: 30, b: 20, c: 10 };
    const result = normalizeTo100(input);
    expect(Object.values(result).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 0);
  });
});

describe("normalizeJordanLebronSplit", () => {
  it("handles exact 100 split", () => {
    const result = normalizeJordanLebronSplit(60, 40);
    expect(result.michaelJordan + result.lebronJames).toBeCloseTo(100);
  });

  it("normalizes when sum is not 100", () => {
    const result = normalizeJordanLebronSplit(55, 55);
    expect(result.michaelJordan + result.lebronJames).toBeCloseTo(100);
  });
});
