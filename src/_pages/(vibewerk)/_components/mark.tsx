import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { site } from "../site";

/** The name with its mark: a V cut out of a solid block. */
export function Wordmark(): JSX.Element {
  return (
    <Span className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground">
      <Div
        data-testid="site-mark"
        className="size-6 bg-primary [clip-path:polygon(evenodd,0_0,100%_0,100%_100%,0_100%,0_0,16%_20%,35%_20%,50%_59%,65%_20%,84%_20%,60%_80%,40%_80%,16%_20%)]"
      />
      {site.name}
    </Span>
  );
}
