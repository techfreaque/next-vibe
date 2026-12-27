"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";

import endpoints from "@/payment/risk/attempt-dossier/definition";

import type { OperatorPageData } from "../../context";

export function PaymentRiskPageClient({
  userId,
  ...context
}: OperatorPageData & { userId: string }): JSX.Element {
  const logger = useLogger();
  return (
    <Div className="mx-auto w-full max-w-5xl px-4 py-8">
      <EndpointsPage
        {...context}
        logger={logger}
        endpoint={endpoints}
        endpointOptions={{ read: { initialState: { userId, page: 1 } } }}
      />
    </Div>
  );
}
