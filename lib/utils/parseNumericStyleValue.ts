import type { CSSProperties } from "react";

export function parseNumericStyleValue(
  value: CSSProperties["height"]
): number | undefined {
  if (value !== undefined) {
    switch (typeof value) {
      case "number": {
        return Number.isNaN(value) ? undefined : value;
      }
      case "string": {
        if (value.endsWith("px")) {
          const parsed = parseFloat(value);
          // Ignore malformed values (e.g. "undefinedpx") so that the element is measured instead
          return Number.isNaN(parsed) ? undefined : parsed;
        }
        break;
      }
    }
  }
}
