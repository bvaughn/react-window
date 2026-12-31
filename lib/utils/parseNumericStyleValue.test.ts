import { describe, expect, test } from "vitest";
import { parseNumericStyleValue } from "./parseNumericStyleValue";

describe("parseNumericStyleValue", () => {
  test("should handle undefined styles", () => {
    expect(parseNumericStyleValue(undefined)).toBe(undefined);
  });

  test("should return numeric styles", () => {
    expect(parseNumericStyleValue(20)).toBe(20);
    expect(parseNumericStyleValue(10.5)).toBe(10.5);
  });

  test("should parse string pixel styles", () => {
    expect(parseNumericStyleValue("20px")).toBe(20);
    expect(parseNumericStyleValue("10.5px")).toBe(10.5);
  });

  test("should ignore string percentage styles", () => {
    expect(parseNumericStyleValue("100%")).toBe(undefined);
  });

  test("should parse pixel styles regardless of case or surrounding whitespace", () => {
    expect(parseNumericStyleValue("20PX")).toBe(20);
    expect(parseNumericStyleValue(" 20px ")).toBe(20);
    expect(parseNumericStyleValue("+20px")).toBe(20);
    expect(parseNumericStyleValue("2e1px")).toBe(20);
  });

  test("should ignore invalid pixel styles instead of returning NaN", () => {
    expect(parseNumericStyleValue("abcpx")).toBe(undefined);
    expect(parseNumericStyleValue("px")).toBe(undefined);
    expect(parseNumericStyleValue("20pxx")).toBe(undefined);
  });

  test("should ignore string relative styles", () => {
    expect(parseNumericStyleValue("1rem")).toBe(undefined);
    expect(parseNumericStyleValue("1em")).toBe(undefined);
    expect(parseNumericStyleValue("1vh")).toBe(undefined);
  });
});
