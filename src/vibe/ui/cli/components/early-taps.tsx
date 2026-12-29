import type { JSX } from "react";

import type { EarlyTapsProps } from "../../web/components/early-taps";

// CLI: output has no page code to wait for.
export function EarlyTaps({ children }: EarlyTapsProps): JSX.Element {
  return <>{children}</>;
}
