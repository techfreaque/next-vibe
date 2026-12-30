"use client";

import { BlockResult } from "next-vibe/dataflow/dashboard/widget/results";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useMemo } from "react";

import { EXPENSE_FIGURES_ALIAS } from "../../figures/constants";
import expenseFigures from "../../figures/definition";
import type definition from "./definition";

export function ExpenseRepaymentBlocks({
  companyId,
  employeeId,
  search,
  status,
  onEmployee,
}: {
  companyId: string;
  employeeId?: string;
  search?: string;
  status?: (typeof expenseFigures.GET)["types"]["RequestOutput"]["status"];
  onEmployee: (employeeId: string) => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const options = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          employeeId,
          search,
          status,
          figures: ["openRepaymentsTotal", "openRepaymentsByEmployee"],
        },
      },
    }),
    [companyId, employeeId, search, status],
  );
  const { read } = useEndpoint(expenseFigures, options, logger, user);
  const totals = read?.data?.openRepaymentsTotal;
  const people = read?.data?.openRepaymentsByEmployee;
  const problem =
    read?.response?.success === false ? read.response.message : undefined;
  if (!totals && !problem) {
    return <LoadingBlock />;
  }
  const openEmployee = (link: SenseLink): void => {
    const id = link.data?.employeeId;
    if (typeof id === "string" && id !== employeeId) {
      onEmployee(id);
    }
  };

  return (
    <Div className="grid min-w-0 items-start gap-3 @2xl:grid-cols-[minmax(12rem,1fr)_minmax(0,2fr)]">
      <Div className="self-start">
        <BlockResult
          locale={locale}
          period={null}
          block={{
            id: "openRepaymentsTotal",
            source: {
              tool: EXPENSE_FIGURES_ALIAS,
              figure: "openRepaymentsTotal",
            },
            display: "tile",
            width: 12,
            heading: t("response.openAmount"),
            result: totals ?? null,
            problem,
          }}
        />
      </Div>
      {people && (
        <BlockResult
          locale={locale}
          period={null}
          onOpen={openEmployee}
          block={{
            id: "openRepaymentsByEmployee",
            source: {
              tool: EXPENSE_FIGURES_ALIAS,
              figure: "openRepaymentsByEmployee",
            },
            display: "table",
            width: 12,
            heading: t("enums.reportScope.openRepayments"),
            result: { ...people, link: undefined },
          }}
        />
      )}
    </Div>
  );
}
