"use client";

import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { MotionDiv } from "next-vibe/ui/components/motion";
import { useResizeObserver } from "next-vibe/ui/hooks/use-resize-observer";
import type { JSX, ReactNode } from "react";
import { useRef, useState } from "react";

const GROW_S = 0.28;
/** The next page is shorter while it loads: wait before getting smaller. */
const SHRINK_AFTER_S = 0.25;

/**
 * As high as what is inside, up to the screen, and it gets there without a
 * jump. On a phone it is the whole screen.
 */
export function FollowHeight({
  floats,
  still,
  children,
}: {
  floats: boolean;
  /** The visitor wants no movement. */
  still: boolean;
  children: ReactNode;
}): JSX.Element {
  const inside = useRef<DivRefObject>(null);
  const { height } = useResizeObserver(inside);
  const [seen, setSeen] = useState({ height: 0, before: 0 });
  if (seen.height !== height) {
    setSeen({ height, before: seen.height });
  }
  return (
    <MotionDiv
      initial={false}
      animate={floats && height > 0 ? { height } : {}}
      transition={{
        // The first height is no change.
        duration: still || seen.before === 0 ? 0 : GROW_S,
        delay: !still && height < seen.before ? SHRINK_AFTER_S : 0,
        ease: [0.3, 0, 0.1, 1],
      }}
      className="h-full overflow-hidden md:h-auto md:rounded-xl md:shadow-[0_32px_64px_-32px_rgb(0_0_0/0.35)]"
    >
      <Div
        ref={inside}
        className="flex h-full flex-col md:h-auto md:max-h-[calc(100dvh-4rem)]"
      >
        {children}
      </Div>
    </MotionDiv>
  );
}
