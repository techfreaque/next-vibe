"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import identityReview from "@/api-keys/unlock/review/definition";
import paymentOversight from "@/payment/risk/oversight/definition";
import { OversightView } from "@/payment/risk/oversight/enum";

import type { OperatorPageData } from "../context";

export function OperatorPaymentReviewPageClient(
  context: OperatorPageData,
): JSX.Element {
  const logger = useLogger();
  const refund = useSearchParams()?.get("refund") === "1";
  return (
    <Div className="mx-auto w-full max-w-6xl px-4 py-8">
      {refund ? (
        <EndpointsPage
          {...context}
          logger={logger}
          endpoint={paymentOversight}
          endpointOptions={{
            read: {
              initialState: {
                view: OversightView.REFUND_APPEALS,
                page: 1,
                limit: 20,
              },
            },
          }}
        />
      ) : (
        <EndpointsPage {...context} logger={logger} endpoint={identityReview} />
      )}
    </Div>
  );
}
