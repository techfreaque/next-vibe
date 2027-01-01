"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import type { JSX } from "react";

import {
  isOpenPaymentRun,
  payingRunTextKey,
  type PaymentRunStage,
} from "./enum";
import { type PaymentBatchTranslationKey, scopedTranslation } from "./i18n";
import listDefinition from "./list/definition";

interface RunOfBill {
  batchId: string;
  batchNumber: string;
}

/**
 * What saving does to the run: nothing, because it is refused; the run pays
 * less; the same, but a credit waits when the bank has the file; or the bank
 * already shows the money.
 */
export type RunEffect = "refused" | "lowers" | "credit" | "bank";

function effectKey(
  effect: RunEffect,
  status: PaymentRunStage,
): PaymentBatchTranslationKey {
  const isOpen = isOpenPaymentRun(status);
  if (effect === "refused") {
    return payingRunTextKey(status);
  }
  if (effect === "bank") {
    return isOpen ? "inRun.bank" : "inRun.bankPaid";
  }
  if (isOpen) {
    return "inRun.lowers";
  }
  return effect === "credit" ? "inRun.creditAtBank" : "inRun.atBank";
}

function useOpenRun(): (batchId: string) => void {
  const { push } = useWidgetNavigation();
  return (batchId) => {
    void import("./[batchId]/get/definition").then(({ default: run }) =>
      push(run.GET, { urlPathParams: { batchId } }),
    );
  };
}

/** Before saving: the run that pays these bills and what saving does to it. */
export function BillRuns({
  companyId,
  billIds,
  effect,
}: {
  companyId: string | undefined;
  billIds: readonly (string | null | undefined)[];
  effect: RunEffect;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const interactive = useWidgetIsInteractive();
  const openRun = useOpenRun();
  const asked = billIds.flatMap((id) => id || []);
  const { data } = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { companyId, billIds: asked, page: 1, pageSize: 20 },
    options: { enabled: interactive && asked.length > 0 },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  if (!data || asked.length === 0 || data.batches.length === 0) {
    return null;
  }
  return (
    <>
      {data.batches.map(({ id, batchNumber, status }) => (
        <ResultBanner
          key={id}
          variant={effect === "bank" ? "info" : "warning"}
          title={t(effectKey(effect, status), { batchNumber })}
          message={
            effect !== "refused" && status === "APPROVED"
              ? t("inRun.approveAgain")
              : undefined
          }
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-2 self-start"
            onClick={() => openRun(id)}
          >
            {t("problems.solve.run")}
          </Button>
        </ResultBanner>
      ))}
    </>
  );
}

/** In a list: the run a bill is in, as a link. */
export function BillRunLink({ run }: { run: RunOfBill }): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const interactive = useWidgetIsInteractive();
  const openRun = useOpenRun();
  return (
    <Button
      type="button"
      variant="link"
      size="sm"
      disabled={!interactive}
      className="h-auto min-h-11 justify-start whitespace-normal p-0 text-left text-xs underline @lg:min-h-0"
      onClick={(event): void => {
        event.stopPropagation();
        openRun(run.batchId);
      }}
    >
      {t("inRun.label", { batchNumber: run.batchNumber })}
    </Button>
  );
}
