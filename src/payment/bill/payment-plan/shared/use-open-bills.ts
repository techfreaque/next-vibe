"use client";

import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import planDefinition, { type PaymentPlanResponse } from "../definition";

/** Later than any pay date: the plan then lists every open bill. */
const NO_END = "9899-12-31";

/** Every open bill of a company with its pay date, for the forms of the plan. */
export function useOpenBills(
  companyId: string | undefined,
  enabled = true,
  /** A run that is being changed: its bills count as free. */
  changedRunId?: string,
): PaymentPlanResponse | undefined {
  const interactive = useWidgetIsInteractive();
  return useApiQuery({
    endpoint: planDefinition.GET,
    requestData: { companyId: companyId ?? "", until: NO_END, changedRunId },
    options: { enabled: interactive && enabled && Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data;
}
