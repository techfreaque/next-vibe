"use client";

import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { MotionDiv } from "next-vibe/ui/components/motion";
import { useResizeObserver } from "next-vibe/ui/hooks/use-resize-observer";
import type { JSX, ReactNode } from "react";
import { useRef, useState } from "react";

export const GROW_S = 0.28;
/** A window leaves some of the page around it. */
const SCREEN = "calc(100dvh - 4rem)";
/** The sheet of the note while its app loads. */
const SHEET = 420;

/**
 * As high as what is inside, up to the screen. Once the app has settled it
 * never gets smaller, and a finished job keeps the height it has: whoever
 * reaches for a button finds it where it was. On a phone it is the whole screen.
 */
export function FollowHeight({
  floats,
  still,
  settled,
  fixed,
  children,
}: {
  floats: boolean;
  /** The visitor wants no movement. */
  still: boolean;
  /** The first screen is complete. */
  settled: boolean;
  /** The job is done: nothing moves any more. */
  fixed: boolean;
  children: ReactNode;
}): JSX.Element {
  const inside = useRef<DivRefObject>(null);
  const { height } = useResizeObserver(inside);
  const [floor, setFloor] = useState(0);
  if (settled && height > floor) {
    setFloor(height);
  }
  return (
    <MotionDiv
      initial={false}
      animate={floats ? { height: settled ? height : SHEET } : {}}
      transition={{
        duration: still ? 0 : GROW_S,
        ease: [0.3, 0, 0.1, 1],
      }}
      className="h-full overflow-hidden md:h-auto md:rounded-xl md:shadow-[0_32px_64px_-32px_rgb(0_0_0/0.35)]"
    >
      <Div
        ref={inside}
        style={{
          display: "flex",
          flexDirection: "column",
          ...(floats
            ? {
                minHeight: floor,
                maxHeight: fixed && floor > 0 ? floor : SCREEN,
              }
            : { height: "100%" }),
        }}
      >
        {children}
      </Div>
    </MotionDiv>
  );
}
