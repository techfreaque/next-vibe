"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { z } from "zod";

import endpoints from "@/contact/tickets/admin/list/definition";

import type { OperatorPageData } from "../context";

export function OperatorSupportPageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  const customer = z.uuid().safeParse(useSearchParams()?.get("customer"));
  return (
    <Div className="mx-auto w-full max-w-6xl px-4 py-8">
      <EndpointsPage
        {...context}
        logger={logger}
        endpoint={endpoints}
        endpointOptions={{
          read: {
            initialState: customer.success ? { customerId: customer.data } : {},
          },
        }}
      />
    </Div>
  );
}
