"use client";

import { type ComponentProps, type JSX, lazy, Suspense } from "react";

const LeadCapture = lazy(async () => ({
  default: (await import("./landing-actions")).LeadCaptureIsland,
}));

export function LeadCaptureIsland(
  props: ComponentProps<typeof LeadCapture>,
): JSX.Element {
  return (
    <Suspense fallback={null}>
      <LeadCapture {...props} />
    </Suspense>
  );
}
