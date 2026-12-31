import type { CSSProperties } from "react";

// CSS lengths are case-insensitive and may be surrounded by whitespace
// (e.g. "400PX" or " 400px "), and the numeric part may use a sign or
// exponent notation (e.g. "+400px" or "4e2px").
const PIXEL_VALUE_REGEX =
  /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)px\s*$/i;

export function parseNumericStyleValue(
  value: CSSProperties["height"]
): number | undefined {
  if (value !== undefined) {
    switch (typeof value) {
      case "number": {
        return value;
      }
      case "string": {
        const match = PIXEL_VALUE_REGEX.exec(value);
        if (match) {
          return parseFloat(match[1]);
        }
        break;
      }
    }
  }
}
