"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";

import definition, { type ExpenseFiguresRequest } from "./definition";

export function useRepaymentFigures(
  filters: Pick<
    ExpenseFiguresRequest,
    "companyId" | "employeeId" | "search" | "status"
  >,
  enabled = true,
): ReturnType<typeof useApiQuery<typeof definition.GET>> {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  return useApiQuery({
    endpoint: definition.GET,
    requestData: {
      ...filters,
      figures: ["openRepaymentsTotal", "openRepaymentsByEmployee"],
    },
    options: { enabled },
    logger,
    user,
  });
}
