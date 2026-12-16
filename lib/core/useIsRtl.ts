import { useState, type CSSProperties, type HTMLAttributes } from "react";
import { useIsomorphicLayoutEffect } from "../hooks/useIsomorphicLayoutEffect";
import { resolveIsRtl } from "../utils/isRtl";

export function useIsRtl(
  element: HTMLElement | null,
  dir: HTMLAttributes<HTMLElement>["dir"],
  styleDirection?: CSSProperties["direction"]
) {
  const [value, setValue] = useState(dir === "rtl");

  useIsomorphicLayoutEffect(() => {
    if (element) {
      setValue(resolveIsRtl(element, dir));
    } else if (dir === "rtl" || dir === "ltr") {
      setValue(dir === "rtl");
    }
  }, [dir, element, styleDirection]);

  return value;
}
