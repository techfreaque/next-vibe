"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";
import {
  PAYMENT_SOLUTION_KEYS,
  PAYMENT_SOLUTIONS,
  type PaymentProblem,
  paymentProblemText,
  type PaymentSolution,
} from "./problems";

interface ProblemBill {
  billId: string;
  currency: string;
  iban: string | null;
  bic: string | null;
  /** The run the bill is in. */
  batchId: string | null;
  problems: readonly PaymentProblem[];
}

/** Opens the place where somebody removes a problem. */
function useSolveProblem(
  companyId: string,
): (problem: PaymentProblem, bill: ProblemBill) => void {
  const { push } = useWidgetNavigation();
  const inWindow = { renderInModal: true, popNavigationOnSuccess: 1 };
  const openRun = (batchId: string): void => {
    void import("./[batchId]/get/definition").then(({ default: run }) =>
      push(run.GET, { urlPathParams: { batchId } }),
    );
  };
  return (problem, bill) => {
    const { billId } = bill;
    const batchId = problem.batchId ?? bill.batchId;
    const solution: PaymentSolution = PAYMENT_SOLUTIONS[problem.kind];
    switch (solution) {
      case "addAccount":
      case "account":
        void import("../payment-plan/supplier-account/definition").then(
          ({ default: account }) =>
            push(account.POST, {
              data: {
                billId,
                // The account of somebody else is no starting point.
                iban:
                  problem.kind === "ownAccount"
                    ? undefined
                    : (bill.iban ?? undefined),
                bic: bill.bic ?? undefined,
              },
              ...inWindow,
            }),
        );
        return;
      case "schedule":
        void import("../payment-plan/schedule/definition").then(
          ({ default: schedule }) =>
            push(schedule.POST, { data: { billId }, ...inWindow }),
        );
        return;
      case "audit":
        void import("@/finance/audit-controls/list/definition").then(
          ({ default: checks }) =>
            push(checks.GET, {
              data: { companyId, ruleCode: "SUPPLIER_IBAN_CHANGE" },
            }),
        );
        return;
      case "run":
      case "update":
        if (batchId) {
          openRun(batchId);
        }
        return;
      case "bill":
        void import("../[billId]/get/definition").then(({ default: bills }) =>
          push(bills.GET, { urlPathParams: { billId } }),
        );
    }
  };
}

/** What is wrong with paying a bill, each with the button that solves it. */
export function PaymentProblems({
  bill,
  companyId,
  hideSolutions = [],
}: {
  bill: ProblemBill;
  companyId: string;
  /** Solutions the page already offers once for all bills. */
  hideSolutions?: readonly PaymentSolution[];
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { t } = scopedTranslation.scopedT(locale);
  const solve = useSolveProblem(companyId);
  if (bill.problems.length === 0) {
    return null;
  }
  return (
    <Div data-wrap="" className="flex min-w-0 flex-col gap-1">
      {bill.problems.map((problem) => {
        const solution = PAYMENT_SOLUTIONS[problem.kind];
        return (
          <Div
            key={problem.kind}
            className="flex flex-wrap items-center gap-x-2 text-sm"
          >
            <Span className="text-warning">
              {paymentProblemText(problem, bill.currency, locale)}
            </Span>
            {interactive && !hideSolutions.includes(solution) ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto min-h-11 p-0 underline @lg:min-h-0"
                onClick={(event): void => {
                  event.stopPropagation();
                  solve(problem, bill);
                }}
              >
                {t(PAYMENT_SOLUTION_KEYS[solution])}
              </Button>
            ) : null}
          </Div>
        );
      })}
    </Div>
  );
}
