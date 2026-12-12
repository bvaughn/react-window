import { renderHook } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { useIsRtl } from "./useIsRtl";

describe("useIsRtl", () => {
  test("should read the DOM element's direction when no explicit prop provided", () => {
    const ltrElement = document.createElement("div");
    ltrElement.dir = "ltr";

    const rtlElement = document.createElement("div");
    rtlElement.dir = "rtl";

    const { result, rerender } = renderHook(
      (element: HTMLElement) => useIsRtl(element, undefined),
      { initialProps: ltrElement }
    );

    expect(result.current).toBe(false);

    rerender(rtlElement);
    expect(result.current).toBe(true);

    rerender(ltrElement);
    expect(result.current).toBe(false);
  });

  test("should read direction set with CSS when no explicit prop provided", () => {
    const ancestor = document.createElement("div");
    ancestor.style.direction = "rtl";

    const element = document.createElement("div");
    ancestor.appendChild(element);

    const { result } = renderHook(() => useIsRtl(element, undefined));
    expect(result.current).toBe(true);
  });

  test("should let CSS direction override an inherited dir attribute", () => {
    const rtlAncestor = document.createElement("div");
    rtlAncestor.dir = "rtl";

    const ltrElement = document.createElement("div");
    ltrElement.style.direction = "ltr";
    rtlAncestor.appendChild(ltrElement);

    const { result } = renderHook(() => useIsRtl(ltrElement, undefined));
    expect(result.current).toBe(false);
  });

  test("should let CSS direction override the element's own dir attribute", () => {
    const element = document.createElement("div");
    element.dir = "rtl";
    element.style.direction = "ltr";

    const { result } = renderHook(() => useIsRtl(element, undefined));
    expect(result.current).toBe(false);
  });

  test("should let an explicit dir win over CSS direction", () => {
    const element = document.createElement("div");
    element.style.direction = "ltr";

    const { result, rerender } = renderHook(
      (dir: "auto" | "ltr" | "rtl" | undefined) => useIsRtl(element, dir),
      { initialProps: "rtl" as "auto" | "ltr" | "rtl" | undefined }
    );
    expect(result.current).toBe(true);

    // "auto" and undefined fall back to detection
    rerender("auto");
    expect(result.current).toBe(false);
    rerender(undefined);
    expect(result.current).toBe(false);
  });

  test("should fall back to detection for dir=auto", () => {
    const element = document.createElement("div");
    element.style.direction = "rtl";

    const { result, rerender } = renderHook(
      (dir: "auto" | "ltr") => useIsRtl(element, dir),
      { initialProps: "ltr" as "auto" | "ltr" }
    );
    expect(result.current).toBe(false);

    rerender("auto");
    expect(result.current).toBe(true);
  });

  test("should update when an explicit direction changes", () => {
    const element = document.createElement("div");

    const { result, rerender } = renderHook(
      (dir: "ltr" | "rtl") => useIsRtl(element, dir),
      { initialProps: "ltr" as "ltr" | "rtl" }
    );

    expect(result.current).toBe(false);

    rerender("rtl");
    expect(result.current).toBe(true);

    rerender("ltr");
    expect(result.current).toBe(false);
  });
});
