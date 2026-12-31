"use client";

import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import type { JSX, RefObject } from "react";
import { useEffect, useRef } from "react";

/** How far below the visible part the next rows are asked for. */
const LOAD_MORE_MARGIN = "600px 0px";

/**
 * Calls `onVisible` when it nears the visible part: infinite scroll. Give it
 * the number of rows as `key`, so that it asks again while it is still near.
 */
export function LoadMoreSentinel({
  onVisible,
  scroller,
}: {
  onVisible: () => void;
  /** The box that scrolls, when it is not the page itself. */
  scroller?: RefObject<DivRefObject | null>;
}): JSX.Element {
  const ref = useRef<DivRefObject>(null);
  const callback = useRef(onVisible);
  useEffect(() => {
    callback.current = onVisible;
  });
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      // No way to see the scroll position (native app): draw everything.
      callback.current();
      return undefined;
    }
    const node = ref.current;
    if (!(node instanceof Element)) {
      return undefined;
    }
    const root = scroller?.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          callback.current();
        }
      },
      {
        root: root instanceof Element ? root : null,
        rootMargin: LOAD_MORE_MARGIN,
      },
    );
    observer.observe(node);
    return (): void => observer.disconnect();
  }, [scroller]);
  return <Div ref={ref} aria-hidden={true} className="h-px w-full" />;
}
