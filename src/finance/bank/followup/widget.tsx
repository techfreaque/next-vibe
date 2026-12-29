"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import candidatesDefinition from "../candidates/definition";
import { bankLineLabel, BankLinePicker } from "../shared/line-picker";
import { BankPageHeader } from "../shared/page-header";
import type definition from "./definition";

export function BankFollowupWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const action = form.watch("action");
  const companyId = form.watch("companyId");
  const lineId = form.watch("lineId");
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const submitting = useWidgetIsSubmitting();
  const billId = data?.billId;
  const candidateRead = useApiQuery({
    endpoint: candidatesDefinition.GET,
    requestData: { companyId, lineId },
    options: { enabled: interactive && !data && Boolean(companyId && lineId) },
    logger,
    user,
  });
  const loaded = candidateRead.data;
  const review =
    loaded?.statementLine.id === lineId &&
    loaded?.selectedCompanyId === companyId
      ? loaded
      : undefined;
  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("adjustment.followup")}
        subtitle={t("adjustment.followupHint")}
      />
      {data && (
        <ResultBanner
          title={t(
            data.released
              ? "adjustment.releaseSuccess"
              : "adjustment.draftReady",
          )}
          variant="success"
        />
      )}
      {billId && interactive && (
        <Button
          type="button"
          onClick={() => {
            void import("@/payment/bill/[billId]/get/definition").then(
              ({ default: definition }) =>
                push(definition.GET, { urlPathParams: { billId } }),
            );
          }}
        >
          {t("adjustment.openDraft")}
        </Button>
      )}
      {!data && interactive && (
        <Div className="grid gap-3 sm:grid-cols-2">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <SelectFieldWidget fieldName="action" field={field.children.action} />
          {companyId && (
            <BankLinePicker
              key={companyId}
              companyId={companyId}
              value={lineId}
              status={action === "release" ? "matched" : "all"}
              onSelect={(id) => {
                if (lineId !== id) {
                  form.setValue("lineId", id, { shouldDirty: true });
                  form.setValue("expectedJournalLineId", undefined, {
                    shouldDirty: true,
                  });
                  form.setValue("expectedMatchedAt", undefined, {
                    shouldDirty: true,
                  });
                }
              }}
            />
          )}
          {review && <P>{bankLineLabel(review.statementLine, locale)}</P>}
          {candidateRead.isError && (
            <ResultBanner
              variant="warning"
              title={candidateRead.error?.message ?? t("errors.network.title")}
            />
          )}
          {action === "draft" && (
            <>
              <P>{t("adjustment.draftHint")}</P>
              <EntityPickerFieldWidget
                fieldName="vendorId"
                field={field.children.vendorId}
              />
              <AccountFieldWidget
                fieldName="expenseAccountId"
                field={field.children.expenseAccountId}
                prefer={["EXPENSE"]}
              />
            </>
          )}
          {action === "release" && (
            <>
              <P>{t("adjustment.releaseHint")}</P>
              <TextFieldWidget
                fieldName="reverseDate"
                field={field.children.reverseDate}
              />
              <TextFieldWidget
                fieldName="reason"
                field={field.children.reason}
              />
            </>
          )}
          <BooleanFieldWidget
            fieldName="confirm"
            field={field.children.confirm}
          />
          <FormAlertWidget field={{}} />
          <Button
            type="button"
            disabled={
              submitting || !review || !action || !form.watch("confirm")
            }
            onClick={() => {
              if (!review) {
                return;
              }
              if (
                action === "release" &&
                !form.getValues("expectedMatchedAt")
              ) {
                form.setValue(
                  "expectedJournalLineId",
                  review.matchedJournalLineId ?? undefined,
                );
                form.setValue(
                  "expectedMatchedAt",
                  review.matchedAt ?? undefined,
                );
              }
              onSubmit?.();
            }}
          >
            {t(
              action === "release"
                ? "adjustment.release"
                : "adjustment.confirmDraft",
            )}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
