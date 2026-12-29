import { Div } from "next-vibe/ui/components/div";
import { H2 } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

/**
 * The name of what was opened. The keyboard goes on from here, and a screen
 * reader says where the person is.
 */
export function PlaceTitle({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      id={id}
      tabIndex={-1}
      className={cn("min-w-0 outline-none", className)}
    >
      <H2 className="m-0 line-clamp-3 border-0 p-0 text-xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-2xl">
        {children}
      </H2>
    </Div>
  );
}
