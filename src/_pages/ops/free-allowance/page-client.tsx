"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import endpoints from "@/credits/public-cap/definition";

import type { OperatorPageData } from "../context";

export function FreeAllowancePageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  const editing = useSearchParams()?.get("edit") === "1";
  return (
    <Div className="mx-auto w-full max-w-6xl px-4 py-8">
      <EndpointsPage
        key={editing ? "edit" : "overview"}
        {...context}
        logger={logger}
        endpoint={endpoints}
        forceMethod={editing ? "POST" : "GET"}
      />
    </Div>
  );
}
