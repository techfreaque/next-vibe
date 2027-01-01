"use client";

import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { JSX } from "react";

import {
  CancelAnswer,
  PlanNotCanceled,
} from "@/subscription/cancel/answer/widget";
import { InitialSubscriptionContext } from "@/subscription/initial-subscription-context";

import type { CanceledPageData } from "./page";

/** No tabs here: the page has one question. */
export function CanceledPageClient({
  locale,
  user,
  cancellation,
  link,
  picked,
  initialSubscription,
}: CanceledPageData): JSX.Element {
  const logger = useLogger();
  const viewer = { locale, user, logger };
  return (
    <InitialSubscriptionContext.Provider value={initialSubscription}>
      <Div
        data-testid="canceled-page"
        className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 md:pb-24"
      >
        {cancellation ? (
          <CancelAnswer
            {...viewer}
            cancellation={cancellation}
            link={link ?? undefined}
            picked={picked ?? undefined}
          />
        ) : (
          <PlanNotCanceled {...viewer} />
        )}
      </Div>
    </InitialSubscriptionContext.Provider>
  );
}
