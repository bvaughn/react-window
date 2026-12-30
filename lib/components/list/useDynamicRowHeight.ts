import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/useIsomorphicLayoutEffect";
import { useStableCallback } from "../../hooks/useStableCallback";
import { getOwnerWindow } from "../../utils/getOwnerWindow";
import { getResizeObserverClass } from "../../utils/getResizeObserverClass";
import { getItemIndex } from "../../core/itemIndex";
import type { DynamicRowHeight } from "./types";

function createInitialMap(
  initialRowHeights: ReadonlyMap<number, number> | readonly number[] | undefined
): Map<number, number> {
  const map = new Map<number, number>();
  if (initialRowHeights !== undefined) {
    // Invalid heights would corrupt cached row positions; treat them as unmeasured
    initialRowHeights.forEach((height: number, index: number) => {
      if (Number.isFinite(height) && height > 0) {
        map.set(index, height);
      }
    });
  }
  return map;
}

/**
 * Creates a cache of measured row heights for lists whose rows can't be sized ahead of time.
 * Pass the returned value as the `rowHeight` prop of `List` (or the `itemSize` option of `useVirtualizer`);
 * rendered rows are then measured with a `ResizeObserver` and the list updates as their sizes change.
 *
 * Rows that have not yet been measured use the `defaultRowHeight` (or `initialRowHeights`, if provided).
 *
 * ℹ️ Dynamic row heights are more expensive than fixed sizes; prefer a number or function when row heights are known.
 */
export function useDynamicRowHeight({
  defaultRowHeight,
  initialRowHeights,
  key
}: {
  /**
   * Estimated height (in pixels) of rows that have not yet been measured.
   */
  defaultRowHeight: number;

  /**
   * Row heights (in pixels) that are known or can be estimated ahead of time, e.g. estimated from each row's content.
   * This can be either an array (where each item is the height of the row at that index) or a Map of row index to height.
   *
   * These values are used in place of `defaultRowHeight` until rows are rendered and measured,
   * so providing them can make server-rendered lists and initial scroll positions more accurate.
   *
   * ℹ️ This value is only read when the hook first mounts and when the `key` changes.
   */
  initialRowHeights?: ReadonlyMap<number, number> | readonly number[];

  /**
   * Changing this value clears all measured row heights,
   * e.g. when the list renders a different set of data.
   */
  key?: string | number;
}) {
  const [state, setState] = useState<{
    key: string | number | undefined;
    map: Map<number, number>;
  }>(() => ({
    key,
    map: createInitialMap(initialRowHeights)
  }));

  if (state.key !== key) {
    setState({
      key,
      map: createInitialMap(initialRowHeights)
    });
  }

  const { map } = state;

  const getAverageRowHeight = useCallback(() => {
    let totalHeight = 0;

    map.forEach((height) => {
      totalHeight += height;
    });

    if (totalHeight === 0) {
      return defaultRowHeight;
    }

    return totalHeight / map.size;
  }, [defaultRowHeight, map]);

  const getRowHeight = useCallback(
    (index: number) => {
      const measuredHeight = map.get(index);
      if (measuredHeight !== undefined) {
        return measuredHeight;
      }

      // Keep estimates stable when rowProps change (see issue #863), but do not
      // store them as measurements or include them in the measured average.
      return defaultRowHeight;
    },
    [defaultRowHeight, map]
  );

  const setRowHeight = useCallback((index: number, size: number) => {
    setState((prevState) => {
      if (prevState.map.get(index) === size) {
        return prevState;
      }

      const clonedMap = new Map(prevState.map);
      clonedMap.set(index, size);

      return {
        ...prevState,
        map: clonedMap
      };
    });
  }, []);

  const resizeObserverCallback = useStableCallback(
    (entries: ResizeObserverEntry[]) => {
      if (entries.length === 0) {
        return;
      }

      const measurements = new Map<number, number>();
      entries.forEach((entry) => {
        const { borderBoxSize, target } = entry;

        // Elements without a valid index can't be associated with a row
        // (useVirtualizer warns about these when they're registered)
        const index = getItemIndex(target);
        if (index === undefined) {
          return;
        }

        // Block and inline sizes are logical; in vertical writing modes the block size is the element's width
        const { blockSize, inlineSize } = borderBoxSize[0];
        const height = isVerticalWritingMode(target) ? inlineSize : blockSize;
        if (!height) {
          // Ignore heights that have not yet been measured (e.g. <img> elements that have not yet loaded)
          return;
        }

        measurements.set(index, height);
      });

      if (measurements.size === 0) {
        return;
      }

      // Read the DOM above, then copy the cache at most once per delivery,
      // and only if a height changed.
      setState((prevState) => {
        let nextMap = prevState.map;

        measurements.forEach((height, index) => {
          if (nextMap.get(index) !== height) {
            if (nextMap === prevState.map) {
              nextMap = new Map(prevState.map);
            }
            nextMap.set(index, height);
          }
        });

        return nextMap === prevState.map
          ? prevState
          : { ...prevState, map: nextMap };
      });
    }
  );

  // Rows may be rendered into another window (e.g. a popup rendered into via a portal),
  // and observers only report on elements in documents they belong to
  const resizeObserverRef = useRef<{
    resizeObserver: ResizeObserver;
    view: Window;
  } | null>(null);

  // Rows currently being observed (and the observer observing each)
  const observedElementsRef = useRef(new Map<Element, ResizeObserver>());

  useEffect(
    () => () => {
      resizeObserverRef.current?.resizeObserver.disconnect();
      resizeObserverRef.current = null;
    },
    []
  );

  const observeRowElements = useCallback(
    (elements: Element[] | NodeListOf<Element>) => {
      const observed: [Element, ResizeObserver][] = [];

      elements.forEach((element) => {
        const view = getOwnerWindow(element);

        // Rows from one list share a window, so this only happens if the list moves to another window
        if (resizeObserverRef.current?.view !== view) {
          resizeObserverRef.current?.resizeObserver.disconnect();

          const ResizeObserverClass = getResizeObserverClass(element);
          resizeObserverRef.current = ResizeObserverClass
            ? {
                resizeObserver: new ResizeObserverClass(resizeObserverCallback),
                view
              }
            : null;
        }

        const resizeObserver = resizeObserverRef.current?.resizeObserver;
        if (resizeObserver) {
          // Observe the border box, since that's what is measured
          // (otherwise e.g. a change in padding or border width would not be reported)
          resizeObserver.observe(element, { box: "border-box" });
          observed.push([element, resizeObserver]);
          observedElementsRef.current.set(element, resizeObserver);
        }
      });

      return () => {
        observed.forEach(([element, resizeObserver]) => {
          resizeObserver.unobserve(element);
          if (observedElementsRef.current.get(element) === resizeObserver) {
            observedElementsRef.current.delete(element);
          }
        });
      };
    },
    [resizeObserverCallback]
  );

  // Changing the key clears measured heights, but rows that stay mounted won't resize and so won't be reported again;
  // observing them again reports their current sizes into the new cache
  useIsomorphicLayoutEffect(() => {
    const resizeObserver = resizeObserverRef.current?.resizeObserver;
    observedElementsRef.current.forEach((observer, element) => {
      if (observer === resizeObserver) {
        resizeObserver.unobserve(element);
        resizeObserver.observe(element, { box: "border-box" });
      }
    });
  }, [key]);

  return useMemo<DynamicRowHeight>(
    () => ({
      getAverageRowHeight,
      getRowHeight,
      setRowHeight,
      observeRowElements
    }),
    [getAverageRowHeight, getRowHeight, setRowHeight, observeRowElements]
  );
}

function isVerticalWritingMode(element: Element): boolean {
  const { writingMode } = getOwnerWindow(element).getComputedStyle(element);

  // e.g. "vertical-rl", "vertical-lr", "sideways-rl", "sideways-lr"
  return (
    writingMode.startsWith("vertical") || writingMode.startsWith("sideways")
  );
}
