"use client";

import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorCreditActionPage } from "../../action-page";
import { VendorCreditStatus } from "../../enum";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VendorCreditVoidWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const creditNoteId =
    useWidgetForm<typeof definition.POST>()?.watch("creditNoteId") ?? "";

  return (
    <VendorCreditActionPage
      creditNoteId={creditNoteId}
      title={t("void.title")}
      consequence={t("void.widget.consequence")}
      tone="warning"
      allowed={(note) =>
        note.canWrite &&
        note.status !== VendorCreditStatus.VOIDED &&
        note.allocations.every((allocation) => allocation.reversedAt !== null)
      }
      blockedMessage={t("errors.liveAllocations")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "void.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      doneTitle={t("void.success.title")}
      doneMessage={t("void.success.description")}
    />
  );
}
