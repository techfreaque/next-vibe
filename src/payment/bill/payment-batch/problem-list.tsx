"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useState } from "react";

import scheduleDefinition from "../payment-plan/schedule/definition";
import { refreshPaymentRun } from "./[batchId]/shared/refresh";
import { scopedTranslation } from "./i18n";
import {
  ACCEPTABLE_WARNINGS,
  type AcceptableWarning,
  isSettled,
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
  onPayOn: ((day: string | undefined) => void) | undefined,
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
      case "day":
        onPayOn?.(problem.payBy);
        return;
      case "edit":
        // In a saved run the amount follows when it is saved again; a bill
        // that is in none has its amount in the plan.
        if (bill.batchId) {
          onPayOn?.(undefined);
          return;
        }
        void import("../payment-plan/schedule/definition").then(
          ({ default: schedule }) =>
            push(schedule.POST, { data: { billId }, ...inWindow }),
        );
        return;
      case "bill":
      case "otherBill":
        void import("../[billId]/get/definition").then(({ default: bills }) =>
          push(bills.GET, {
            urlPathParams: { billId: problem.otherBillId ?? billId },
          }),
        );
    }
  };
}

/** What is wrong with paying a bill, each with the button that solves it. */
export function PaymentProblems({
  bill,
  companyId,
  hideSolutions = [],
  onPayOn,
}: {
  bill: ProblemBill;
  companyId: string;
  /** Solutions the page already offers once for all bills. */
  hideSolutions?: readonly PaymentSolution[];
  /** Changes the pay day, or opens the run to do so. */
  onPayOn?: (day: string | undefined) => void;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { t } = scopedTranslation.scopedT(locale);
  const solve = useSolveProblem(companyId, onPayOn);
  const logger = useWidgetLogger();
  const accepting = useApiMutation(
    scheduleDefinition.POST,
    logger,
    useWidgetUser(),
  );
  // Gone at once, also on screens that show the answer of an earlier check.
  const [accepted, setAccepted] = useState<readonly string[]>([]);
  const accept = async (kind: AcceptableWarning): Promise<void> => {
    const result = await accepting.mutateAsync({
      requestData: { billId: bill.billId, acceptWarning: kind },
    });
    if (result.success) {
      setAccepted((before) => [...before, `${bill.billId}:${kind}`]);
      // Then the server says who and when.
      await refreshPaymentRun(logger);
    }
  };
  if (bill.problems.length === 0) {
    return null;
  }
  return (
    <Div data-wrap="" className="flex min-w-0 flex-col gap-1">
      {bill.problems.map((problem) => {
        const solution = PAYMENT_SOLUTIONS[problem.kind];
        const acceptable = ACCEPTABLE_WARNINGS.find(
          (kind) => kind === problem.kind,
        );
        const saidNow = accepted.includes(`${bill.billId}:${problem.kind}`);
        const settled = saidNow || isSettled(problem);
        return (
          <Div
            key={problem.kind}
            className="flex flex-wrap items-center gap-x-2 text-sm"
          >
            <Span
              className={settled ? "text-muted-foreground" : "text-warning"}
            >
              {paymentProblemText(problem, bill.currency, locale)}
              {saidNow && !isSettled(problem)
                ? ` ${t("problems.acceptedNow")}`
                : ""}
              {problem.accepted && problem.confirmedOn
                ? ` ${t("problems.accepted", {
                    name: problem.confirmedBy ?? "",
                    day: formatDocDate(problem.confirmedOn, locale),
                  })}`
                : ""}
            </Span>
            {interactive &&
            !settled &&
            !hideSolutions.includes(solution) &&
            (solution !== "day" || onPayOn) ? (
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
                {solution === "day" && problem.payBy
                  ? t("problems.solve.payOn", {
                      day: formatDocDate(problem.payBy, locale),
                    })
                  : t(PAYMENT_SOLUTION_KEYS[solution])}
              </Button>
            ) : null}
            {interactive && !settled && acceptable ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto min-h-11 p-0 underline @lg:min-h-0"
                disabled={accepting.isPending}
                onClick={(event): void => {
                  event.stopPropagation();
                  void accept(acceptable);
                }}
              >
                {t("problems.solve.accept")}
              </Button>
            ) : null}
          </Div>
        );
      })}
    </Div>
  );
}

type WarnedBill = ProblemBill & {
  supplierName: string;
  billNumber: string | null;
};

/**
 * What somebody should know before the money goes: about the day, then bill
 * by bill. Shows nothing when there is nothing to say.
 */
export function PaymentWarnings({
  day,
  bills,
  companyId,
  currency,
  note,
  onPayOn,
}: {
  day: readonly PaymentProblem[];
  bills: readonly WarnedBill[];
  companyId: string;
  currency: string;
  note?: string;
  onPayOn?: (day: string | undefined) => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const warned = bills.filter(({ problems }) => problems.length > 0);
  const count = warned.reduce(
    (sum, { problems }) =>
      sum + problems.filter((problem) => !isSettled(problem)).length,
    day.length,
  );
  if (count === 0 && warned.length === 0) {
    return null;
  }
  const list = (
    <Div className="flex w-full min-w-0 flex-col gap-3">
      <PaymentProblems
        bill={{
          billId: "",
          currency,
          iban: null,
          bic: null,
          batchId: null,
          problems: day,
        }}
        companyId={companyId}
        onPayOn={onPayOn}
      />
      {warned.map((bill) => (
        <Div key={bill.billId} className="min-w-0">
          <Span className="block text-sm font-medium break-words">
            {[bill.supplierName, bill.billNumber].filter(Boolean).join(", ")}
          </Span>
          <PaymentProblems
            bill={bill}
            companyId={companyId}
            onPayOn={onPayOn}
          />
        </Div>
      ))}
    </Div>
  );
  // Only what somebody already called right: noted, not a warning.
  return count === 0 ? (
    list
  ) : (
    <ResultBanner
      variant="warning"
      title={t("problems.lookAt", { count })}
      message={note}
    >
      {list}
    </ResultBanner>
  );
}
