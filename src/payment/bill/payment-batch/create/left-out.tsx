"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import type { JSX } from "react";

import { scopedTranslation as planTranslation } from "../../payment-plan/i18n";
import {
  PLAN_BLOCKER_KEYS,
  type PlanBlocker,
  planBlockers,
} from "../../payment-plan/shared/blockers";
import type { PlanRowOut } from "../../payment-plan/shared/endpoint-basics";
import { useSolveBlocker } from "../../payment-plan/shared/use-solve-blocker";
import type definition from "./definition";

const SOLVE_KEYS = {
  alreadyPaid: "release.solve.notApproved",
  held: "schedule.title",
  notApproved: "release.solve.notApproved",
  noIban: "plan.addIban",
} as const satisfies Record<PlanBlocker, string>;

/** The open bills this run cannot pay: why, and the button that changes it. */
export function LeftOutBills({
  bills,
  expanded,
}: {
  bills: PlanRowOut[];
  expanded: boolean;
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.POST>();
  const { t: planT } = planTranslation.scopedT(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const solveBlocker = useSolveBlocker();
  if (bills.length === 0) {
    return null;
  }
  const openRun = (batchId: string): void => {
    void import("../[batchId]/get/definition").then(({ default: batch }) =>
      push(batch.GET, { urlPathParams: { batchId } }),
    );
  };
  const obstacles = (
    bill: PlanRowOut,
  ): { text: string; label: string; solve: () => void }[] => {
    const { batchId, batchNumber } = bill;
    return batchId && batchNumber
      ? [
          {
            text: t("create.widget.assignedRun", { batchNumber }),
            label: t("create.widget.viewBatch"),
            solve: () => openRun(batchId),
          },
        ]
      : planBlockers(bill).map((blocker) => ({
          text: planT(PLAN_BLOCKER_KEYS[blocker]),
          label: planT(
            blocker === "noIban" && !bill.vendorId
              ? "release.solve.notApproved"
              : SOLVE_KEYS[blocker],
          ),
          solve: () => solveBlocker(blocker, bill),
        }));
  };
  return (
    <AdminFormMore
      title={planT("release.leftOut", { count: bills.length })}
      expanded={expanded}
    >
      <DetailGrid columns={1} className="@lg:col-span-2">
        {bills.map((bill) => (
          <DetailField
            key={bill.billId}
            label={[bill.supplierName, bill.billNumber]
              .filter(Boolean)
              .join(", ")}
            value={
              <Div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {obstacles(bill).map(({ text, label, solve }) => (
                  <Span
                    key={text}
                    className="flex flex-wrap items-center gap-x-2"
                  >
                    <Span>{text}</Span>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="min-h-11 p-0 @lg:min-h-0"
                      onClick={solve}
                    >
                      {label}
                    </Button>
                  </Span>
                ))}
              </Div>
            }
          />
        ))}
      </DetailGrid>
    </AdminFormMore>
  );
}
