"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import endpoints from "@/users/view/definition";

import type { OperatorPageData } from "../../context";

export function OperatorAccountPageClient({
  userId,
  ...context
}: OperatorPageData & { userId: string }): JSX.Element {
  const logger = useLogger();
  const tab =
    useSearchParams()?.get("tab") === "billing" ? "billing" : undefined;
  return (
    <Div className="mx-auto w-full max-w-5xl px-4 py-8">
      <EndpointsPage
        {...context}
        logger={logger}
        endpoint={endpoints}
        endpointOptions={{ read: { initialState: { userId, tab } } }}
      />
    </Div>
  );
}
