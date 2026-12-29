"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX, ReactNode } from "react";

import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";
import { DocumentLineItems } from "@/finance/document-line-items";

import { VendorCreditAllocationKind, VendorCreditStatus } from "../../enum";
import { vendorCreditStatus } from "../../status";
import type definition from "./definition";

const STAGES = [VendorCreditStatus.DRAFT, VendorCreditStatus.POSTED] as const;

export function VendorCreditGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const note = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();

  if (!note?.id) {
    return (
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-8 pb-6">
        <EntityPickerFieldWidget
          fieldName="creditNoteId"
          field={field.children.creditNoteId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "get.widget.select" as const }}
        />
      </Div>
    );
  }

  const money = (amount: number): string =>
    formatMoney(amount, note.currency, locale);
  const status = vendorCreditStatus(note.status, t);
  const isDraft = note.status === VendorCreditStatus.DRAFT;
  const isPosted = note.status === VendorCreditStatus.POSTED;
  const live = note.allocations.filter(({ reversedAt }) => reversedAt === null);
  const liveRefunds = live.filter(
    ({ kind }) => kind === VendorCreditAllocationKind.REFUND,
  );
  const appliedToBills = live.reduce(
    (total, { kind, amount }) =>
      kind === VendorCreditAllocationKind.BILL ? total + amount : total,
    0,
  );
  const pushOptions = {
    urlPathParams: { creditNoteId: note.id },
    popNavigationOnSuccess: 1,
  };

  const openPost = (): void => {
    void import("../post/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openEdit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, pushOptions),
    );
  };
  const openLineAdd = (): void => {
    void import("../lines/add/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openAllocate = (): void => {
    void import("../allocate/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openRefund = (): void => {
    void import("../refund/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const openVoid = (): void => {
    void import("../void/definition").then((def) =>
      navigation.push(def.default.POST, pushOptions),
    );
  };
  const removeLine = (lineId: string): void => {
    void import("../lines/remove/definition").then((def) =>
      navigation.push(def.default.POST, {
        urlPathParams: { creditNoteId: note.id },
        data: { lineId },
        renderInModal: true,
      }),
    );
  };
  const reverseAllocation = (allocationId: string): void => {
    void import("../../allocation/[allocationId]/reverse/definition").then(
      (def) =>
        navigation.push(def.default.POST, {
          urlPathParams: { allocationId },
          renderInModal: true,
        }),
    );
  };
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { billId } }),
    );
  };
  const openJournal = (entryId: string): void => {
    void import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
      (def) => navigation.push(def.default.GET, { urlPathParams: { entryId } }),
    );
  };

  const buttons: ReactNode =
    interactive && note.canWrite ? (
      <>
        {isDraft && (
          <>
            <Button
              type="button"
              size="sm"
              disabled={note.lines.length === 0}
              onClick={openPost}
            >
              {t("get.widget.post")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openEdit}
            >
              {t("get.widget.edit")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openLineAdd}
            >
              {t("get.widget.addLine")}
            </Button>
          </>
        )}
        {(isDraft || (isPosted && live.length === 0)) && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={openVoid}
          >
            {t("get.widget.void")}
          </Button>
        )}
      </>
    ) : null;

  const stages =
    note.status === VendorCreditStatus.VOIDED
      ? [...STAGES, VendorCreditStatus.VOIDED]
      : STAGES;
  // A click on "Posted" runs the same action as the Post button.
  const canPost =
    interactive && note.canWrite && isDraft && note.lines.length > 0;
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={stages.map((value) => ({ value, label: t(value) }))}
      value={note.status}
      onSelect={canPost ? openPost : undefined}
      canSelect={(value) => value === VendorCreditStatus.POSTED}
    />
  );

  const lineTable =
    note.lines.length === 0 ? (
      <Span className="block p-4 text-sm text-muted-foreground">
        {t("get.widget.noLines")}
      </Span>
    ) : (
      <DocumentLineItems
        title={t("get.widget.tabLines")}
        lines={note.lines.map((line) => ({
          ...line,
          detail: line.accountName ?? t("get.widget.accountFromBill"),
        }))}
        labels={{
          description: t("get.widget.colDescription"),
          quantity: t("get.widget.colQuantity"),
          unitPrice: t("get.widget.colPrice"),
          tax: t("get.widget.colTax"),
          total: t("get.widget.colTotal"),
        }}
        money={money}
        sums={[
          {
            key: "net",
            label: t("response.subtotal"),
            value: money(note.subtotal),
          },
          {
            key: "vat",
            label: t("response.taxAmount"),
            value: money(note.taxAmount),
          },
          {
            key: "total",
            label: t("response.total"),
            value: money(note.total),
            strong: true,
          },
        ]}
        action={
          interactive && isDraft && note.canWrite
            ? {
                label: t("get.widget.removeLine"),
                render: (line): JSX.Element => (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto self-start p-0 text-destructive"
                    onClick={() => removeLine(line.id)}
                  >
                    {t("get.widget.removeLine")}
                  </Button>
                ),
              }
            : undefined
        }
      />
    );

  const allocationsTab =
    note.allocations.length === 0 ? (
      <Span className="text-sm text-muted-foreground">
        {t("get.widget.noAllocations")}
      </Span>
    ) : (
      <Div className="divide-y rounded-sm border text-sm">
        {note.allocations.map((allocation) => (
          <Div
            key={allocation.id}
            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          >
            <Span className="font-medium">
              {allocation.kind === VendorCreditAllocationKind.BILL
                ? `${t(VendorCreditAllocationKind.BILL)} ${allocation.billNumber ?? ""}`
                : t(VendorCreditAllocationKind.REFUND)}
            </Span>
            <Span className="text-muted-foreground">
              {formatDocDate(allocation.allocatedAt, locale)}
              {allocation.reversedAt
                ? ` · ${t("response.reversedAt")} ${formatDocDate(allocation.reversedAt, locale)}`
                : ""}
            </Span>
            <Span
              className={
                allocation.reversedAt
                  ? "tabular-nums text-muted-foreground line-through"
                  : "tabular-nums"
              }
            >
              {money(allocation.amount)}
            </Span>
            {interactive && (
              <Div className="flex gap-2">
                {allocation.billId && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    onClick={() =>
                      allocation.billId && openBill(allocation.billId)
                    }
                  >
                    {t("get.widget.openBill")}
                  </Button>
                )}
                {allocation.journalEntryId && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    onClick={() =>
                      allocation.journalEntryId &&
                      openJournal(allocation.journalEntryId)
                    }
                  >
                    {t("get.widget.openJournal")}
                  </Button>
                )}
                {note.canWrite && !allocation.reversedAt && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-destructive"
                    onClick={() => reverseAllocation(allocation.id)}
                  >
                    {t("get.widget.reverse")}
                  </Button>
                )}
              </Div>
            )}
          </Div>
        ))}
      </Div>
    );

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={note.creditNoteNumber}
        subtitle={note.supplierName}
        badges={
          <StatusPill
            status={note.status}
            label={status.label}
            variant={status.variant}
          />
        }
      />
      {note.hasStockedLines && isDraft ? (
        <ResultBanner
          variant="info"
          title={t("get.widget.stockHint")}
          message={t("post.widget.stockHint")}
        />
      ) : null}
      {interactive && note.canWrite && isPosted && note.remaining > 0 && (
        <Div className="flex flex-col gap-3 rounded-sm border p-4">
          <Span className="font-semibold">
            {t("get.widget.supplierAction")}
          </Span>
          {note.originalBillOpen === 0 && (
            <Span className="text-sm text-muted-foreground">
              {t("get.widget.billSettled")}
            </Span>
          )}
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={note.originalBillOpen === 0 ? "default" : "outline"}
              onClick={openRefund}
            >
              {t("get.widget.moneyReturned")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={openAllocate}
            >
              {t("get.widget.creditApplied")}
            </Button>
          </Div>
        </Div>
      )}
      {interactive && (note.originalBillId || note.journalEntryId) ? (
        <Div className="flex flex-wrap gap-2">
          {note.originalBillId && (
            <Button
              type="button"
              variant={
                liveRefunds.length > 0 && note.remaining === 0
                  ? "default"
                  : "outline"
              }
              size="sm"
              onClick={() =>
                note.originalBillId && openBill(note.originalBillId)
              }
            >
              {t(
                liveRefunds.length > 0
                  ? "get.widget.viewCost"
                  : "get.widget.openBill",
              )}
            </Button>
          )}
          {note.journalEntryId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                note.journalEntryId && openJournal(note.journalEntryId)
              }
            >
              {t("get.widget.openJournal")}
            </Button>
          )}
        </Div>
      ) : null}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("get.widget.supplier")}
          empty={t("get.widget.noValue")}
          fields={[
            {
              id: "supplier",
              label: t("response.supplierName"),
              value: note.supplierName,
            },
            {
              id: "vat",
              label: t("response.supplierVatNumber"),
              value: note.supplierVatNumber,
            },
            {
              id: "bill",
              label: t("response.originalBillNumber"),
              value: note.originalBillNumber,
            },
            {
              id: "reason",
              label: t("response.reason"),
              value: note.reason,
            },
          ]}
        />
        <RecordFieldGroup
          title={t("get.widget.document")}
          empty={t("get.widget.noValue")}
          fields={[
            {
              id: "date",
              label: t("response.issueDate"),
              value: formatDocDate(note.issueDate, locale),
            },
            {
              id: "total",
              label: t("response.total"),
              value: money(note.total),
            },
            // A draft is applied to nothing yet: it shows what posting changes.
            ...(isDraft
              ? []
              : [
                  ...(appliedToBills > 0 || liveRefunds.length === 0
                    ? [
                        {
                          id: "allocated",
                          label: t("response.allocated"),
                          value: money(appliedToBills),
                        },
                      ]
                    : []),
                  ...liveRefunds.map(({ id, amount, allocatedAt }) => ({
                    id,
                    label: t(VendorCreditAllocationKind.REFUND),
                    value: [
                      money(amount),
                      formatDocDate(allocatedAt, locale),
                    ].join(" · "),
                  })),
                  {
                    id: "remaining",
                    label: t("response.remaining"),
                    value: money(note.remaining),
                  },
                ]),
            ...(note.originalBillOpen === null
              ? []
              : [
                  {
                    id: "billOpen",
                    label: t("response.originalBillOpen"),
                    value: money(note.originalBillOpen),
                  },
                  ...(isDraft
                    ? [
                        {
                          id: "afterPosting",
                          label: t("response.openAfterPosting"),
                          value: money(
                            Math.max(0, note.originalBillOpen - note.total),
                          ),
                        },
                      ]
                    : []),
                ]),
          ]}
        />
      </RecordFieldGroups>
      <Tabs defaultValue="lines">
        <TabsList>
          <TabsTrigger value="lines">
            {t("get.widget.tabLines")} ({note.lines.length})
          </TabsTrigger>
          <TabsTrigger value="allocations">
            {t("get.widget.tabAllocations")} ({note.allocations.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="lines">{lineTable}</TabsContent>
        <TabsContent value="allocations">{allocationsTab}</TabsContent>
      </Tabs>
    </RecordSheet>
  );

  const documents = interactive ? (
    <Div className="mt-4">
      <RecordAttachmentsPanel
        companyId={note.companyId}
        recordType={AttachmentRecordType.VENDOR_CREDIT}
        recordId={note.id}
      />
    </Div>
  ) : null;

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={note.creditNoteNumber}
        buttons={buttons}
        statusbar={statusbar}
      >
        {sheet}
        {documents}
      </RecordFormView>
    );
  }

  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {interactive && navigation.canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => navigation.pop()}
        >
          {t("get.widget.back")}
        </Button>
      )}
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons && <Div className="flex flex-wrap gap-1.5">{buttons}</Div>}
        {statusbar}
      </Div>
      {sheet}
      {documents}
    </WidgetShell>
  );
}
