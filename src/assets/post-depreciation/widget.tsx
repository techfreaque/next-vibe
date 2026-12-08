"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import journal from "@/chart-of-accounts/journal/[entryId]/get/definition";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import definition, {
  type DepreciationPreview,
  type DepreciationReceipt,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { bookMonthSchema, tokenSchema } from "./model";

const readDefinition = { GET: definition.GET };

function PostingReceipt({
  receipt,
}: {
  receipt: DepreciationReceipt;
}): JSX.Element {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { t } = scopedTranslation.scopedT(locale);
  const canOpenJournal =
    interactive &&
    !responseOnly &&
    permissionsRegistry.validateEndpointAccess(journal.GET, user, platform)
      .allowed;

  return (
    <SectionGroup title={t("receipt")}>
      <DetailGrid>
        <DetailField
          label={t("status")}
          value={t(receipt.reversed ? "reversed" : "posted")}
        />
        <DetailField
          label={t("receiptAmount")}
          value={new Intl.NumberFormat(toIntlLocale(locale), {
            style: "currency",
            currency: receipt.currency,
          }).format(Number(receipt.amount))}
        />
        {receipt.entries.map((entry, index) => {
          const label = `${entry.entryNumber} · ${formatDocDate(entry.date, locale)}`;
          return (
            <DetailField
              key={entry.entryId}
              label={t(index === 0 ? "journal" : "reversal")}
              value={
                canOpenJournal ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      navigation.push(journal.GET, {
                        urlPathParams: { entryId: entry.entryId },
                      })
                    }
                  >
                    {label}
                  </Button>
                ) : (
                  label
                )
              }
            />
          );
        })}
      </DetailGrid>
    </SectionGroup>
  );
}

function ReviewDetails({ data }: { data: DepreciationPreview }): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { charge, blocker, receipt } = data;
  return (
    <>
      {blocker && (
        <ResultBanner
          variant="warning"
          title={t("blocked")}
          message={t(`blockers.${blocker}`)}
        />
      )}
      <SectionGroup title={`${data.inventoryNumber} · ${data.assetName}`}>
        <DetailGrid>
          <DetailField label={t("month")} value={data.monthScope} />
          <DetailField
            label={t("bookingDate")}
            value={formatDocDate(data.bookingDate, locale)}
          />
          {charge && (
            <>
              <DetailField
                label={t("from")}
                value={formatDocDate(charge.from, locale)}
              />
              <DetailField
                label={t("through")}
                value={formatDocDate(charge.through, locale)}
              />
              <DetailField
                label={t("amount")}
                value={new Intl.NumberFormat(toIntlLocale(locale), {
                  style: "currency",
                  currency: charge.currency,
                }).format(Number(charge.amount))}
              />
              <DetailField label={t("debit")} value={charge.debit} />
              <DetailField label={t("credit")} value={charge.credit} />
              <DetailField
                label={t("approvalReference")}
                value={charge.approvalReference}
              />
            </>
          )}
        </DetailGrid>
      </SectionGroup>
      {receipt && <PostingReceipt receipt={receipt} />}
    </>
  );
}

export function DepreciationReviewWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const workspaceCompany = useToolCompanyId();
  const companyId = form?.watch("companyId");
  const assetId = form?.watch("assetId");
  const month = form?.watch("month");
  const selectedCompany = workspaceCompany ?? companyId;
  const previous = useRef(selectedCompany);
  const showForm = interactive && !responseOnly;
  useEffect(() => {
    if (!showForm || !form) {
      return;
    }
    if (
      previous.current !== selectedCompany ||
      (workspaceCompany && companyId && companyId !== workspaceCompany)
    ) {
      form.setValue("assetId", "", { shouldDirty: true });
    }
    previous.current = selectedCompany;
    if (workspaceCompany && companyId !== workspaceCompany) {
      form.setValue("companyId", workspaceCompany, { shouldDirty: true });
    }
  }, [companyId, form, selectedCompany, showForm, workspaceCompany]);

  const matching =
    data &&
    (!showForm ||
      (data.companyScope === selectedCompany &&
        data.assetScope === assetId &&
        data.monthScope === month));
  const token = matching ? data.previewToken : null;
  const canConfirm = permissionsRegistry.validateEndpointAccess(
    definition.POST,
    user,
    platform,
  ).allowed;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      <FormAlertWidget field={{}} />
      {showForm && (
        <Div className="grid gap-3 rounded-xl border bg-card p-4 @lg:grid-cols-3 @lg:items-end">
          {!workspaceCompany && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={children.companyId}
            />
          )}
          {selectedCompany && (
            <EntityPickerFieldWidget
              fieldName="assetId"
              field={children.assetId}
              listData={{ companyId: selectedCompany }}
            />
          )}
          <TextFieldWidget fieldName="month" field={children.month} />
          <SubmitButtonWidget<typeof definition.GET>
            field={{ text: "preview" }}
          />
        </Div>
      )}
      {matching && <ReviewDetails data={data} />}
      {showForm && matching && token && canConfirm && (
        <Button
          type="button"
          className="self-start"
          onClick={() =>
            navigation.push(definition.POST, {
              data: {
                companyId: data.companyScope,
                assetId: data.assetScope,
                month: data.monthScope,
                previewToken: token,
              },
            })
          }
        >
          {t("post")}
        </Button>
      )}
    </WidgetShell>
  );
}

export function DepreciationConfirmWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const receipt = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const workspaceCompany = useToolCompanyId();
  const companyId = form?.watch("companyId");
  const assetId = form?.watch("assetId");
  const month = form?.watch("month");
  const token = form?.watch("previewToken");
  const spaceMatches = !workspaceCompany || workspaceCompany === companyId;
  const showForm = interactive && !responseOnly && !receipt;
  const ready = Boolean(
    showForm &&
    spaceMatches &&
    companyId &&
    assetId &&
    bookMonthSchema.safeParse(month).success &&
    tokenSchema.safeParse(token).success,
  );
  const options = useMemo(
    () => ({
      read: {
        initialState: {
          companyId: companyId ?? "",
          assetId: assetId ?? "",
          month: month ?? "",
        },
        queryOptions: { enabled: ready },
      },
    }),
    [assetId, companyId, month, ready],
  );
  const read = useEndpoint(readDefinition, options, logger, user).read;
  const response = read?.response;
  const preview =
    ready &&
    response?.success &&
    response.data.companyScope === companyId &&
    response.data.assetScope === assetId &&
    response.data.monthScope === month
      ? response.data
      : undefined;
  const reviewed = preview?.previewToken === token && Boolean(token);
  const canSubmit = reviewed && !read?.isFetching;
  return (
    <WidgetShell layout="page">
      <WidgetHeader title={t("post")} subtitle={t("confirmHelp")} />
      <FormAlertWidget field={{}} />
      {receipt && (spaceMatches || (!showForm && responseOnly)) && (
        <PostingReceipt receipt={receipt} />
      )}
      {showForm && (
        <>
          {ready && read?.isFetching && <LoadingBlock message={t("preview")} />}
          {ready && response?.success === false && (
            <ResultBanner
              variant="danger"
              title={t("blocked")}
              message={response.message}
            />
          )}
          {preview && <ReviewDetails data={preview} />}
          {canSubmit ? (
            <>
              <BooleanFieldWidget
                fieldName="confirm"
                field={children.confirm}
              />
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "post" }}
              />
            </>
          ) : (
            !read?.isFetching && (
              <ResultBanner variant="warning" title={t("errors.stale")}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    navigation.push(definition.GET, {
                      data: spaceMatches
                        ? { companyId, assetId, month }
                        : { companyId: workspaceCompany },
                    })
                  }
                >
                  {t("preview")}
                </Button>
              </ResultBanner>
            )
          )}
        </>
      )}
    </WidgetShell>
  );
}
