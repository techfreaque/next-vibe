"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import { RecordStageActions } from "next-vibe/unified-ui/templates/record/declared-status";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import {
  defaultPaymentBatchExportFormat,
  paymentBatchStatusLabelKey,
  type PaymentBatchStatusValue,
  paymentBatchStatusVariant,
} from "../../enum";
import { groupedIban } from "../../grouped-iban";
import remindDefinition from "../remind/definition";
import { PaymentBatchReminded } from "../remind/widget";
import { useCreateRunAgain } from "../shared/use-create-again";
import type definition from "./definition";

/** One payment run: how much, from which account, who approved it, which bills. */
export function PaymentBatchGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const recordPage = useRecordPage();
  const createAgain = useCreateRunAgain();
  const batchId = data?.id ?? "";
  const remind = useEndpoint(
    remindDefinition,
    useMemo(() => ({ create: { urlPathParams: { batchId } } }), [batchId]),
    useWidgetLogger(),
    useWidgetUser(),
  ).create;

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("get.widget.back")}
    </Button>
  ) : undefined;

  if (!data?.id) {
    return (
      <WidgetShell layout="page">
        {backButton}
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("get.description")}
        />
        <EntityPickerFieldWidget
          fieldName="batchId"
          field={field.children.batchId}
        />
        <FormAlertWidget field={{}} />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "get.widget.submit" as const }}
        />
      </WidgetShell>
    );
  }

  const openDecision = (action: "approve" | "cancel"): void => {
    void import("../approve/definition").then((def) =>
      push(def.default.POST, {
        urlPathParams: { batchId: data.id },
        data: { action, expectedRevision: data.revision },
      }),
    );
  };
  const reminded = remind?.response;
  const giveAccess = (): void => {
    void import("@/companies/[companyId]/members/invite/definition").then(
      (def) =>
        push(def.default.POST, {
          urlPathParams: { companyId: data.companyId },
        }),
    );
  };
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { billId } }),
    );
  };

  const exportFormat = defaultPaymentBatchExportFormat(data.currency);
  const awaitingApproval =
    data.status === "DRAFT" || data.status === "PENDING_APPROVAL";
  const overpaid = data.items.flatMap((item) =>
    typeof item.currentOpenAmount === "string" &&
    Number(item.amount) > Number(item.currentOpenAmount)
      ? [{ ...item, open: Number(item.currentOpenAmount) }]
      : [],
  );
  // Nobody can approve such a run, so asking for approval would mislead.
  const paysTooMuch = awaitingApproval && overpaid.length > 0;
  const canApprove = data.canApprove && !paysTooMuch;
  const savedAmount = overpaid.reduce(
    (sum, bill) => sum + Number(bill.amount),
    0,
  );
  const openAmount = overpaid.reduce((sum, bill) => sum + bill.open, 0);
  const money = (amount: number): string =>
    formatMoney(amount, data.currency, locale);

  // The bank names its own number for a transfer only once the file is out.
  const reference = (item: (typeof data.items)[number]): string =>
    data.status === "EXPORTED"
      ? `${item.remittanceInfo} · ${item.endToEndId}`
      : item.remittanceInfo;

  const amountComparison = (
    item: (typeof data.items)[number],
  ): JSX.Element | null => {
    if (
      typeof item.currentOpenAmount !== "string" ||
      item.currentOpenAmount === item.billOpenAmountAtPrep
    ) {
      return null;
    }
    return (
      <Span className="block text-xs whitespace-normal text-muted-foreground">
        {t("get.widget.balanceComparison", {
          before: formatMoney(item.billOpenAmountAtPrep, item.currency, locale),
          now: formatMoney(item.currentOpenAmount, item.currency, locale),
        })}
      </Span>
    );
  };

  const openExport = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../export/definition");
      push(def.default.POST, {
        urlPathParams: { batchId: data.id },
        data: {
          format: exportFormat,
        },
      });
    })();
  };

  /** "10 Dec 2026 · name", the part that is known. */
  const by = (
    at: Date | string | null,
    email: string | null,
    userId: string | null,
  ): string =>
    [at ? formatDocDate(at, locale) : null, email ?? userId]
      .filter(Boolean)
      .join(" · ");
  const buttons = interactive ? (
    <>
      {data.canCreateAgain ? (
        <Button type="button" size="sm" onClick={(): void => createAgain(data)}>
          {t("get.widget.createAgain")}
        </Button>
      ) : null}
      {canApprove ? (
        <Button
          type="button"
          size="sm"
          onClick={(): void => openDecision("approve")}
        >
          {t("get.widget.reviewAndApprove")}
        </Button>
      ) : null}
      {data.canExport ? (
        <Button type="button" size="sm" onClick={openExport}>
          {t("get.widget.exportFile")}
        </Button>
      ) : null}
      {data.canCancel && !paysTooMuch ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={(): void => openDecision("cancel")}
        >
          {t("approve.widget.submitCancel")}
        </Button>
      ) : null}
    </>
  ) : null;

  const sheet = (
    <RecordSheet>
      <RecordStageActions
        actions={
          {
            APPROVED:
              interactive && canApprove
                ? (): void => openDecision("approve")
                : undefined,
            EXPORTED: interactive && data.canExport ? openExport : undefined,
          } satisfies Partial<Record<PaymentBatchStatusValue, () => void>>
        }
      />
      <RecordSheetTitle
        title={formatMoney(data.controlSum, data.currency, locale)}
        subtitle={`${t("get.widget.metricExecutionDate")}: ${formatDocDate(data.requestedExecutionDate, locale)}`}
        badges={
          recordPage ? undefined : (
            <StatusPill
              status={data.status}
              label={t(paymentBatchStatusLabelKey(data.status))}
              variant={paymentBatchStatusVariant(data.status)}
            />
          )
        }
      />
      <FormAlertWidget field={{}} />
      {paysTooMuch ? (
        <ResultBanner
          variant="warning"
          title={t("get.widget.balanceWarning")}
          message={t("get.widget.balanceDifference", {
            bills: overpaid.map((bill) => bill.billNumber).join(", "),
            saved: money(savedAmount),
            open: money(openAmount),
            difference: money(savedAmount - openAmount),
          })}
        >
          {interactive && data.canCancel ? (
            <Button
              type="button"
              size="sm"
              onClick={(): void => openDecision("cancel")}
            >
              {t("approve.widget.submitCancel")}
            </Button>
          ) : null}
        </ResultBanner>
      ) : null}
      {data.isMakerSelfApprovalBlocked && !paysTooMuch ? (
        <ResultBanner
          variant="info"
          title={t("get.widget.selfApprovalNoticeTitle")}
          message={[
            t("get.widget.selfApprovalNoticeBody"),
            data.approverNames.length > 0
              ? t("get.widget.approvers", {
                  names: data.approverNames.join(", "),
                })
              : null,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {interactive && data.approverNames.length > 0 && !reminded ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={remind?.isSubmitting}
              onClick={(): void => void remind?.submitForm()}
            >
              {t("remind.titleShort")}
            </Button>
          ) : null}
        </ResultBanner>
      ) : null}
      {reminded?.success ? (
        <PaymentBatchReminded reminded={reminded.data.reminded} />
      ) : reminded ? (
        <ResultBanner variant="danger" title={reminded.message} />
      ) : null}
      {data.isSoleApprover ? (
        <ResultBanner
          variant="info"
          title={t("get.widget.soleApproverTitle")}
          message={t("get.widget.soleApproverBody")}
        >
          {interactive ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={giveAccess}
            >
              {t("get.widget.giveAccess")}
            </Button>
          ) : null}
        </ResultBanner>
      ) : null}
      {data.canExport ? (
        <ResultBanner variant="info" title={t("disclaimer")} />
      ) : null}
      <Div className="flex min-w-0 flex-col gap-2">
        <P className="text-base font-semibold">
          {t("get.widget.itemsSection")}
        </P>
        <RecordTable
          label={t("get.widget.itemsSection")}
          compact={data.items.map((item) => (
            <RecordCompactRow
              key={item.id}
              title={item.supplierName}
              amount={formatMoney(item.amount, item.currency, locale)}
              onOpen={
                interactive ? (): void => openBill(item.billId) : undefined
              }
              details={
                <>
                  <Span>{item.billNumber}</Span>
                  <Span>{groupedIban(item.creditorIban)}</Span>
                  {item.creditorBic ? <Span>{item.creditorBic}</Span> : null}
                  <Span>{reference(item)}</Span>
                  {amountComparison(item)}
                </>
              }
            />
          ))}
          columns={[
            { id: "supplier", label: t("get.widget.supplier") },
            { id: "bill", label: t("get.widget.billNumber") },
            { id: "account", label: t("get.widget.creditorIban") },
            { id: "reference", label: t("get.widget.remittanceInfo") },
            { id: "amount", label: t("get.widget.amount"), numeric: true },
          ]}
          rows={data.items.map((item) => {
            const bill = (
              <>
                {item.billNumber}
                {amountComparison(item)}
              </>
            );
            return {
              id: item.id,
              onOpen: interactive
                ? (): void => openBill(item.billId)
                : undefined,
              cells: {
                supplier: item.supplierName,
                bill,
                account: [groupedIban(item.creditorIban), item.creditorBic]
                  .filter(Boolean)
                  .join(" · "),
                reference: reference(item),
                amount: formatMoney(item.amount, item.currency, locale),
              },
            };
          })}
          footer={{
            supplier: t("get.widget.metricTotal"),
            amount: formatMoney(data.controlSum, data.currency, locale),
          }}
        />
        {data.status !== "CANCELLED" ? (
          <P className="text-sm text-muted-foreground">
            {[
              awaitingApproval ? t("get.widget.exportAfterApproval") : null,
              exportFormat === "sepa_pain001"
                ? t("get.widget.sepaExportExplanation")
                : null,
              t("get.widget.exportFormatHint", {
                format: t(`enums.exportFormat.${exportFormat}`),
              }),
            ]
              .filter(Boolean)
              .join(" ")}
          </P>
        ) : null}
      </Div>
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("get.widget.detailsSection")}
          fields={[
            {
              id: "debtorIban",
              label: t("get.widget.debtorIban"),
              value: groupedIban(data.debtorIban),
            },
            {
              id: "debtorName",
              label: t("get.widget.debtorName"),
              value: data.debtorName,
            },
            ...(data.debtorBic
              ? [
                  {
                    id: "debtorBic",
                    label: t("get.widget.debtorBic"),
                    value: data.debtorBic,
                  },
                ]
              : []),
            {
              id: "revision",
              label: t("get.widget.metricRevision"),
              value: data.revision,
            },
          ]}
        />
        <RecordFieldGroup
          title={t("get.response.status")}
          fields={[
            {
              id: "preparedBy",
              label: t("get.widget.preparedBy"),
              value: by(
                data.createdAt,
                data.preparedByEmail,
                data.preparedByUserId,
              ),
            },
            {
              id: "approvedBy",
              label: t("get.widget.approvedBy"),
              value: by(
                data.approvedAt,
                data.approvedByEmail,
                data.approvedByUserId,
              ),
            },
            ...(data.approvalNote
              ? [
                  {
                    id: "approvalNote",
                    label: t("get.widget.approvalNote"),
                    value: data.approvalNote,
                  },
                ]
              : []),
            {
              id: "exportedBy",
              label: t("get.widget.exportedBy"),
              value: by(
                data.exportedAt,
                data.exportedByEmail,
                data.exportedByUserId,
              ),
            },
            ...(data.exportSha256
              ? [
                  {
                    id: "exportSha256",
                    label: t("get.widget.exportSha256"),
                    value: data.exportSha256,
                  },
                ]
              : []),
          ]}
        />
      </RecordFieldGroups>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={data.batchNumber}
        buttons={buttons}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      <WidgetHeader
        size="page"
        title={data.batchNumber}
        subtitle={data.companyName}
        backButton={backButton}
        actions={
          buttons ? (
            <Div className="flex flex-wrap gap-2">{buttons}</Div>
          ) : undefined
        }
      />
      {sheet}
    </WidgetShell>
  );
}
