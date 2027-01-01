"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";

import stepDefinition from "../approve/definition";
import type { PaymentBatchGetResponseOutput } from "../get/definition";
import { refreshPaymentRun } from "./refresh";

/** Steps that need no further answer: one press moves the run. */
export function useRunStep(
  run: Pick<PaymentBatchGetResponseOutput, "id" | "revision"> | undefined,
): {
  take: (action: "submit" | "update") => void;
  isRunning: boolean;
  refusal: string | undefined;
} {
  const logger = useWidgetLogger();
  const step = useApiMutation(stepDefinition.POST, logger, useWidgetUser(), {
    onSuccess: () => refreshPaymentRun(logger),
  });
  return {
    take: (action) => {
      if (run) {
        step.mutate({
          requestData: { action, expectedRevision: run.revision },
          urlPathParams: { batchId: run.id },
        });
      }
    },
    isRunning: step.isPending,
    refusal: step.error?.message,
  };
}
