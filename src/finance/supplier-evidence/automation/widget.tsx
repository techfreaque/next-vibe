"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { JsonFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/json-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { scopedTranslation as mailboxTranslation } from "@/messenger/system-mailbox/bills/i18n";

import type endpoint from "./definition";

export default function SupplierCostAutomation({
  field: { children },
}: {
  field: typeof endpoint.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof endpoint.POST>();
  const { summary } = useWidgetValue<typeof endpoint.POST>() ?? {};
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { t: mailboxT } = mailboxTranslation.scopedT(useWidgetLocale());

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      {interactive && !responseOnly && (
        <Div className="flex max-w-xl flex-col gap-4">
          <EntityPickerFieldWidget
            field={children.companyId}
            fieldName="companyId"
          />
          <BooleanFieldWidget field={children.dryRun} fieldName="dryRun" />
          <TextFieldWidget field={children.from} fieldName="from" />
          <TextFieldWidget field={children.through} fieldName="through" />
          <BooleanFieldWidget
            field={children.scanMailbox}
            fieldName="scanMailbox"
          />
          <NumberFieldWidget field={children.limit} fieldName="limit" />
          <JsonFieldWidget
            field={children.reviewedBills}
            fieldName="reviewedBills"
          />
          <SubmitButtonWidget<typeof endpoint.POST> field={{ text: "title" }} />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {summary && (
        <DetailGrid columns={2}>
          <DetailField
            label={t("providerBindings")}
            value={summary.providerBindings}
          />
          <DetailField
            label={t("monitoringReadings")}
            value={summary.monitoringReadings}
          />
          <DetailField
            label={t("providerDocuments")}
            value={summary.providerDocuments}
          />
          <DetailField
            label={t("prepaidFunding")}
            value={summary.prepaidFunding}
          />
          <DetailField
            label={t("processorFeeSources")}
            value={summary.processorFeeSources}
          />
          <DetailField
            label={t("processorFeesWithoutBill")}
            value={summary.processorFeesWithoutBill}
          />
          <DetailField
            label={t("processorFeesWithAmbiguousOwner")}
            value={summary.processorFeesWithAmbiguousOwner}
          />
          <DetailField label={t("mailbox")} value={t(summary.mailbox.status)} />
          {summary.mailbox.status === "scanned" && (
            <>
              <DetailField
                label={t("scanned")}
                value={summary.mailbox.scanned}
              />
              <DetailField
                label={t("newDrafts")}
                value={summary.mailbox.newDrafts}
              />
              <DetailField
                label={t("existing")}
                value={summary.mailbox.existing}
              />
              <DetailField label={t("review")} value={summary.mailbox.review} />
              <DetailField
                label={t("skipped")}
                value={summary.mailbox.skipped}
              />
              {summary.mailbox.limitReached && (
                <DetailField label={t("mailbox")} value={t("limitReached")} />
              )}
            </>
          )}
          <DetailField
            label={t("eligible")}
            value={summary.approvals.eligible}
          />
          <DetailField label={t("posted")} value={summary.approvals.posted} />
          <DetailField
            label={t("replayed")}
            value={summary.approvals.replayed}
          />
          <DetailField label={t("blocked")} value={summary.approvals.blocked} />
        </DetailGrid>
      )}
      {summary?.mailbox.reasons.length ? (
        <ResultBanner
          variant={summary.mailbox.status === "blocked" ? "danger" : "warning"}
          title={mailboxT(
            summary.mailbox.status === "blocked"
              ? "reasonsTitle"
              : "noticesTitle",
          )}
          message={summary.mailbox.reasons
            .map((reason) => mailboxT(reason))
            .join(" ")}
        />
      ) : null}
    </WidgetShell>
  );
}
