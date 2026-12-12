import type { HTMLAttributes } from "react";
import { getOwnerWindow } from "./getOwnerWindow";

export function isRtl(element: HTMLElement) {
  const ownerWindow = getOwnerWindow(element);

  let currentElement: HTMLElement | null = element;
  while (currentElement) {
    // Direction can be set with CSS (e.g. `direction: rtl` on an ancestor)
    // as well as with the dir attribute; the computed style reflects both,
    // including which one wins when they disagree.
    const { direction } = ownerWindow.getComputedStyle(currentElement);
    if (direction === "rtl" || direction === "ltr") {
      return direction === "rtl";
    }

    // Some environments (e.g. jsdom) don't resolve the computed direction
    // from dir attributes or inheritance, so fall back to reading them.
    if (currentElement.dir === "rtl" || currentElement.dir === "ltr") {
      return currentElement.dir === "rtl";
    }

    currentElement = currentElement.parentElement;
  }

  return false;
}

// An explicit direction always wins; otherwise ("auto" or undefined) it is detected from the DOM
export function resolveIsRtl(
  element: HTMLElement,
  dir?: HTMLAttributes<HTMLElement>["dir"]
) {
  return dir === "rtl" || dir === "ltr" ? dir === "rtl" : isRtl(element);
}
