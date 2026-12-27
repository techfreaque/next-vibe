"use client";

import endpoints from "next-vibe/logger/error-monitor/logs/definition";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import type { OperatorPageData } from "../context";

export function OperatorErrorLogPageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  const fingerprint = useSearchParams()?.get("fingerprint") ?? undefined;
  return (
    <Div className="mx-auto w-full max-w-6xl px-4 py-8">
      <EndpointsPage
        {...context}
        logger={logger}
        endpoint={endpoints}
        endpointOptions={{ read: { initialState: { fingerprint } } }}
      />
    </Div>
  );
}
