"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import endpoints from "@/credits/anti-farming/report/definition";

import type { OperatorPageData } from "../context";

export function OperatorRelatedAccountsPageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  return (
    <Div className="mx-auto w-full max-w-6xl px-4 py-8">
      <EndpointsPage {...context} logger={logger} endpoint={endpoints} />
    </Div>
  );
}
