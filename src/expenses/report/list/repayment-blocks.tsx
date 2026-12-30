"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { BlockResult } from "next-vibe/dataflow/dashboard/widget/results";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { EXPENSE_FIGURES_ALIAS } from "../../figures/constants";
import type { ExpenseFiguresRequest } from "../../figures/definition";
import { useRepaymentFigures } from "../../figures/hooks";
import type markPaid from "../../repayment/mark-paid/definition";
import type definition from "./definition";

interface Balance {
  amount: number;
  currency: (typeof markPaid.POST)["types"]["RequestOutput"]["currency"];
}

export function ExpenseRepaymentBlocks({
  companyId,
  canMarkPaid,
  employeeId,
  search,
  status,
  onEmployee,
}: {
  companyId: string;
  canMarkPaid: boolean;
  employeeId?: string;
  search?: string;
  status?: ExpenseFiguresRequest["status"];
  onEmployee: (employeeId: string) => void;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const query = useRepaymentFigures({ companyId, employeeId, search, status });
  const totals = query.data?.openRepaymentsTotal;
  const people = query.data?.openRepaymentsByEmployee;
  const problem = query.error?.message;
  if (query.isLoadingFresh || (!totals && !problem)) {
    return <LoadingBlock />;
  }
  const employees = new Map<string, { name: string; balances: Balance[] }>();
  for (const { cells, link } of people?.rows ?? []) {
    const id = link?.data?.employeeId;
    const { employee, amount } = cells;
    const currency = CurrenciesArr.find((code) => code === cells.currency);
    if (
      typeof id !== "string" ||
      typeof employee !== "string" ||
      typeof amount !== "number" ||
      !currency
    ) {
      continue;
    }
    const person = employees.get(id) ?? { name: employee, balances: [] };
    person.balances.push({ amount, currency });
    employees.set(id, person);
  }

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
      {people &&
        (employees.size === 0 ? (
          <EmptyBlock title={t("widget.nothingToReimburse")} />
        ) : (
          <Div className="divide-y rounded-md border">
            {[...employees].map(([id, person]) => (
              <Div
                key={id}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2"
              >
                {id !== employeeId ? (
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto min-w-0 justify-start whitespace-normal p-0 text-left font-semibold"
                    onClick={() => onEmployee(id)}
                  >
                    <Span className="min-w-0 break-words">{person.name}</Span>
                  </Button>
                ) : (
                  <Span className="min-w-0 break-words text-sm font-semibold">
                    {person.name}
                  </Span>
                )}
                <Div className="flex min-w-0 flex-col gap-1">
                  {person.balances.map(({ amount, currency }) => (
                    <Div
                      key={currency}
                      className="flex items-center justify-end gap-1 @md:gap-2"
                    >
                      <Span className="text-sm font-semibold tabular-nums">
                        {formatMoney(amount, currency, locale)}
                      </Span>
                      {canMarkPaid && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-auto min-h-9 max-w-36 whitespace-normal px-2 py-1 text-xs @md:max-w-none @md:text-sm"
                          onClick={() => {
                            void import("../../repayment/mark-paid/definition").then(
                              ({ default: repayment }) => {
                                return navigation.push(repayment.POST, {
                                  data: {
                                    companyId,
                                    employeeId: id,
                                    currency,
                                    expectedAmount: amount,
                                    search,
                                    status,
                                  },
                                });
                              },
                            );
                          }}
                        >
                          {t("repayment.mark")}
                        </Button>
                      )}
                    </Div>
                  ))}
                </Div>
              </Div>
            ))}
          </Div>
        ))}
    </Div>
  );
}
