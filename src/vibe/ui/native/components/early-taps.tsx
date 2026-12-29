import type { JSX } from "react";

import type { EarlyTapsProps } from "../../web/components/early-taps";
import { Div } from "./div";

/** Native screens never show before their code runs: nothing to keep. */
export function EarlyTaps({
  children,
  className,
}: EarlyTapsProps): JSX.Element {
  return <Div className={className}>{children}</Div>;
}
