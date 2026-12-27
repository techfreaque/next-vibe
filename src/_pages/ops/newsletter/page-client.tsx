"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import signups from "@/newsletter/data-sources/newsletter-subscriptions-new/definition";
import unsubscribes from "@/newsletter/data-sources/newsletter-unsubscribes/definition";

import type { OperatorPageData } from "../context";

export function OperatorNewsletterPageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  return (
    <Div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8">
      <EndpointsPage {...context} logger={logger} endpoint={signups} />
      <EndpointsPage {...context} logger={logger} endpoint={unsubscribes} />
    </Div>
  );
}
