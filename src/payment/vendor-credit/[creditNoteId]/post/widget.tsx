"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { BillRuns } from "@/payment/bill/payment-batch/bill-runs";

import { VendorCreditActionPage } from "../../action-page";
import { VendorCreditStatus } from "../../enum";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VendorCreditPostWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const creditNoteId =
    useWidgetForm<typeof definition.POST>()?.watch("creditNoteId") ?? "";

  return (
    <VendorCreditActionPage
      creditNoteId={creditNoteId}
      title={t("post.title")}
      consequence={(note) =>
        t(
          note.originalBillOpen === 0
            ? "post.widget.paidConsequence"
            : "post.widget.consequence",
        )
      }
      allowed={(note) =>
        note.canWrite &&
        note.status === VendorCreditStatus.DRAFT &&
        note.lines.length > 0
      }
      blockedMessage={t("errors.notDraft")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      alreadyDone={(note) => note.status === VendorCreditStatus.POSTED}
      doneTitle={t("post.success.title")}
      doneMessage={(note) =>
        t(
          note.originalBillOpen === 0 && note.remaining > 0
            ? "get.widget.billSettled"
            : "post.success.description",
        )
      }
      doneAction={(note) =>
        note.canWrite && note.originalBillOpen === 0 && note.remaining > 0
          ? {
              label: t("get.widget.moneyReturned"),
              onClick: () => {
                void import("../refund/definition").then(
                  ({ default: refund }) =>
                    navigation.replace(refund.POST, {
                      urlPathParams: { creditNoteId: note.id },
                    }),
                );
              },
            }
          : undefined
      }
    >
      {(note) => (
        <>
          <BillRuns
            companyId={note.companyId}
            billIds={[note.originalBillId]}
            effect="credit"
          />
          {note.hasStockedLines ? (
            <ResultBanner
              variant="info"
              title={t("get.widget.stockHint")}
              message={t("post.widget.stockHint")}
            />
          ) : null}
        </>
      )}
    </VendorCreditActionPage>
  );
}
