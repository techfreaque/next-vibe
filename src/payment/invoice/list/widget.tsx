"use client";

import type { WidgetData } from "next-vibe/core/utils/json";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { FilePlus } from "next-vibe/ui/components/icons/FilePlus";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { type JSX, type ReactNode, useMemo } from "react";
import { useController } from "react-hook-form";

import {
  useDocumentListCopy,
  useDocumentListHistory,
} from "@/finance/document-list-hooks";
import {
  DocumentList,
  DocumentPageSize,
  DocumentScopePicker,
  DocumentSearch,
  DocumentStatusTabs,
} from "@/finance/document-list-ui";
import { documentStatusVariant } from "@/finance/document-status";

import { InvoiceStatus, InvoiceStatusDB } from "../../enum";
import { scopedTranslation as reminderTranslation } from "../reminders/i18n";
import type definition from "./definition";
import {
  deriveInvoiceDisplayStatus,
  InvoiceDisplayStatus,
} from "./display-status";
import { OVERDUE_INVOICE_FILTER } from "./filters";

type Row = (typeof definition.GET.types.ResponseOutput)["invoices"][number];

function invoiceReference(row: Row, noReference: string): string {
  return (
    row.invoiceNumber ??
    (row.invoiceSequenceNumber === null
      ? noReference
      : `INV-${row.invoiceSequenceNumber}`)
  );
}

function InvoiceStatusPill({ row }: { row: Row }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const displayStatus = row.displayStatus ?? deriveInvoiceDisplayStatus(row);
  return (
    <StatusPill
      status={t(displayStatus)}
      variant={documentStatusVariant(row.status, {
        overdue: displayStatus === InvoiceDisplayStatus.OVERDUE,
        partialPayment: displayStatus === InvoiceDisplayStatus.PARTLY_PAID,
      })}
    />
  );
}

function useRememberInvoiceList(): (page: number) => void {
  const form = useWidgetForm<typeof definition.GET>();
  const rememberList = useDocumentListHistory("payment-invoice-list");
  return (page): void => {
    const values = form.getValues();
    rememberList({
      search: values.search,
      status: values.status,
      companyId: values.companyId,
      customerId: values.customerId,
      page,
      pageSize: values.pageSize,
    });
  };
}

function InvoiceCreateButton({
  companyId,
  onNavigate,
}: {
  companyId?: string;
  onNavigate?: () => void;
}): JSX.Element {
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const createDocument = async (): Promise<void> => {
    onNavigate?.();
    const [createDef, getDef] = await Promise.all([
      import("../create/definition"),
      import("../[invoiceId]/get/definition"),
    ]);
    push(createDef.default.POST, {
      renderInModal: false,
      data: companyId ? { companyId } : undefined,
      replaceOnSuccess: {
        endpoint: getDef.default.GET,
        getUrlPathParams: (responseData) => ({
          invoiceId: responseData.invoice.id,
        }),
      },
    });
  };
  return (
    <Button
      type="button"
      size="sm"
      onClick={() => void createDocument()}
      className="gap-1.5 whitespace-normal"
    >
      <FilePlus className="h-4 w-4" />
      {t("widget.newInvoice")}
    </Button>
  );
}

function InvoiceDateCell({
  date,
  overdue,
}: {
  date: Date | null;
  overdue?: boolean;
}): JSX.Element | string {
  const locale = useWidgetLocale();
  return date ? (
    <Span
      className={
        overdue ? "text-destructive whitespace-nowrap" : "whitespace-nowrap"
      }
    >
      {formatDocDate(date, locale)}
    </Span>
  ) : (
    "-"
  );
}

function InvoiceDueAmount({ row }: { row: Row }): JSX.Element {
  const locale = useWidgetLocale();
  return (
    <Span
      className={row.amountDue > 0 ? "font-semibold" : "text-muted-foreground"}
    >
      {formatMoney(row.amountDue, row.currency, locale)}
    </Span>
  );
}

function InvoiceScopePicker({
  kind,
  onChange,
}: {
  kind: "company" | "customer";
  onChange: (id?: string) => void;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const value = form.watch(kind === "company" ? "companyId" : "customerId");
  const selectedCompany =
    kind === "company" ? data?.selectedCompanyId : undefined;
  return (
    <DocumentScopePicker
      kind={kind}
      value={value ?? selectedCompany ?? undefined}
      appliedLabel={kind === "company" ? data?.selectedCompanyName : undefined}
      onSelect={onChange}
      onClear={value ? () => onChange() : undefined}
    />
  );
}

function InvoicePageSize({
  onChange,
}: {
  onChange: (size: number) => void;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <DocumentPageSize
      label={t("pageSize.label")}
      value={data?.pageSizeApplied ?? 20}
      onChange={onChange}
    />
  );
}

export function InvoiceCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const tDocument = useDocumentListCopy();
  const locale = useWidgetLocale();
  const { t: reminderT } = reminderTranslation.scopedT(locale);
  const status = form.watch("status");
  const quickFilters = [
    { value: InvoiceStatus.OPEN, label: t("unpaid") },
    { value: OVERDUE_INVOICE_FILTER, label: t("widget.overdue") },
  ] as const;
  const invoices = useMemo(
    () => new Map<string, Row>(data?.invoices.map((row) => [row.id, row])),
    [data?.invoices],
  );
  const updateScope = (
    field: "companyId" | "customerId",
    id?: string,
  ): void => {
    form.setValue(field, id, { shouldDirty: true });
    onSubmit?.();
  };
  const findInvoice = (row: Record<string, WidgetData>): Row | undefined =>
    typeof row.id === "string" ? invoices.get(row.id) : undefined;
  const reference = (row: Row): string =>
    invoiceReference(row, tDocument("documents.noReference"));
  const pageSizeField = (
    <InvoicePageSize
      onChange={(size) => {
        form.setValue("pageSize", size, { shouldDirty: true });
        onSubmit?.();
      }}
    />
  );
  const companyField = (
    <InvoiceScopePicker
      kind="company"
      onChange={(id) => updateScope("companyId", id)}
    />
  );
  const customerField = (
    <InvoiceScopePicker
      kind="customer"
      onChange={(id) => updateScope("customerId", id)}
    />
  );
  return (
    <CollectionSlots
      selectionActions={(keys) => {
        const companyId = data?.selectedCompanyId;
        if (
          !companyId ||
          !data.canCreateInvoice ||
          !keys.length ||
          !keys.every((key) => {
            const invoice = invoices.get(key);
            return invoice?.isOverdue && invoice.status === InvoiceStatus.OPEN;
          })
        ) {
          return [];
        }
        return [
          {
            id: "invoice-reminders",
            label: reminderT("run.titleShort"),
            run: (): void => {
              void import("../reminders/run/definition").then(
                ({ default: reminders }) => {
                  push(reminders.POST, {
                    data: { companyId, invoiceIds: [...keys], dryRun: true },
                  });
                  return undefined;
                },
              );
            },
          },
        ];
      }}
      buttons={
        data?.canCreateInvoice ? (
          <InvoiceCreateButton
            companyId={data.selectedCompanyId ?? undefined}
          />
        ) : undefined
      }
      toolbarLeading={
        onSubmit && (
          <Div className="flex flex-wrap gap-1">
            {quickFilters.map(({ value, label }) => (
              <Button
                key={value}
                type="button"
                variant={status === value ? "default" : "outline"}
                size="sm"
                aria-pressed={status === value}
                onClick={() => {
                  form.setValue(
                    "status",
                    status === value ? undefined : value,
                    {
                      shouldDirty: true,
                    },
                  );
                  form.setValue("page", 1, { shouldDirty: true });
                  onSubmit();
                }}
              >
                {label}
              </Button>
            ))}
          </Div>
        )
      }
      scope={data?.selectedCompanyName ? [data.selectedCompanyName] : undefined}
      filterFields={{
        pageSize: pageSizeField,
        companyId: companyField,
        customerId: customerField,
      }}
      rowTitle={(row) => {
        const invoice = findInvoice(row);
        return invoice && reference(invoice);
      }}
      rowDetail={(row) => {
        const invoice = findInvoice(row);
        return (
          invoice &&
          formatMoney(
            invoice.status === InvoiceStatus.OPEN
              ? invoice.amountDue
              : invoice.amount,
            invoice.currency,
            locale,
          )
        );
      }}
      renderCell={(...[column, , row]) => {
        const invoice = findInvoice(row);
        if (!invoice) {
          return undefined;
        }
        switch (column) {
          case "invoiceNumber":
            return (
              <Span className="font-semibold whitespace-nowrap">
                {reference(invoice)}
              </Span>
            );
          case "invoiceDate":
            return <InvoiceDateCell date={invoice.invoiceDate} />;
          case "dueDate":
            return (
              <InvoiceDateCell
                date={invoice.dueDate}
                overdue={invoice.isOverdue}
              />
            );
          case "displayStatus":
            return <InvoiceStatusPill row={invoice} />;
          case "amount":
            return formatMoney(invoice.amount, invoice.currency, locale);
          case "amountDue":
            return <InvoiceDueAmount row={invoice} />;
          default:
            return undefined;
        }
      }}
    >
      {children}
    </CollectionSlots>
  );
}

export function InvoiceListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const openRelated = useRelatedEntityNavigation();
  const rememberFilters = useRememberInvoiceList();
  const t = useWidgetTranslation<typeof definition.GET>();
  const tDocument = useDocumentListCopy();
  const locale = useWidgetLocale();
  const onPick = usePickerCallback<Row>();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");
  const selection = form.watch("selection");
  const { field: searchField } = useController({
    control: form.control,
    name: "search",
  });
  const { field: statusField } = useController({
    control: form.control,
    name: "status",
  });
  const customerId = form.watch("customerId");
  const money = (amount: number | string, currency: string): string =>
    formatMoney(amount, currency, locale);

  const setPage = (page: number): void => {
    form.setValue("page", page, { shouldDirty: true });
    if (!onPick) {
      rememberFilters(page);
    }
  };

  const clearFilters = (): void => {
    form.reset({
      page: 1,
      pageSize: data?.pageSizeApplied ?? 20,
      ...(selection ? { selection, companyId } : {}),
    });
    setPage(1);
  };

  const openDocument = (row: Row): void => {
    if (onPick) {
      onPick(row);
      return;
    }
    rememberFilters(data?.currentPage ?? 1);
    openRelated(
      () =>
        import("../[invoiceId]/get/definition").then(
          (module) => module.default.GET,
        ),
      { urlPathParams: { invoiceId: row.id } },
    );
  };

  return (
    <DocumentList
      title={t(selection === "credit" ? "widget.creditable" : "widget.title")}
      backLabel={t("widget.back")}
      loadingLabel={t("widget.loading")}
      emptyTitle={t(
        selection === "credit" ? "widget.noCreditable" : "widget.empty.title",
      )}
      emptyHint={onPick ? undefined : t("widget.empty.hint")}
      filterLabel={t("widget.filters")}
      filtered={Boolean(
        statusField.value || searchField.value?.trim() || customerId,
      )}
      activeFilters={Boolean(
        companyId || searchField.value?.trim() || customerId,
      )}
      scopeSummary={data?.selectedCompanyName}
      selecting={Boolean(onPick)}
      statusTabs={
        isInteractive && onSubmit && !selection ? (
          <DocumentStatusTabs
            allLabel={t("status.placeholder")}
            selected={statusField.value}
            options={[
              { status: OVERDUE_INVOICE_FILTER, label: t("widget.overdue") },
              ...InvoiceStatusDB.map((option) => ({
                status: option,
                label: option === InvoiceStatus.OPEN ? t("unpaid") : t(option),
              })),
            ]}
            onSelect={(value) => {
              statusField.onChange(value);
              setPage(1);
            }}
          />
        ) : undefined
      }
      filters={
        isInteractive && onSubmit ? (
          <>
            <DocumentSearch
              value={searchField.value}
              label={t("search.label")}
              placeholder={t("search.placeholder")}
              onChange={(value) => {
                searchField.onChange(value || undefined);
                setPage(1);
              }}
            />
            <Div className="flex min-w-0 flex-wrap items-center gap-2">
              {(!selection || !companyId) && (
                <InvoiceScopePicker
                  kind="company"
                  onChange={(id) => {
                    form.setValue("companyId", id, { shouldDirty: true });
                    setPage(1);
                  }}
                />
              )}
              <InvoiceScopePicker
                kind="customer"
                onChange={(id) => {
                  form.setValue("customerId", id, { shouldDirty: true });
                  setPage(1);
                }}
              />
            </Div>
          </>
        ) : undefined
      }
      create={
        isInteractive && !onPick && data?.canCreateInvoice ? (
          <InvoiceCreateButton
            companyId={data.selectedCompanyId ?? undefined}
            onNavigate={() => rememberFilters(data.currentPage)}
          />
        ) : undefined
      }
      columns={[
        {
          id: "invoiceSequenceNumber",
          label: t("get.response.invoiceSequenceNumber"),
        },
        { id: "customerName", label: t("get.response.customerName") },
        { id: "invoiceDate", label: t("get.response.invoiceDate") },
        { id: "dueDate", label: t("get.response.dueDate") },
        { id: "status", label: t("get.response.status") },
        { id: "amount", label: t("get.response.amount"), numeric: true },
        { id: "amountDue", label: t("get.response.amountDue"), numeric: true },
      ]}
      pageSize={
        isInteractive && onSubmit ? (
          <InvoicePageSize
            onChange={(value) => {
              form.setValue("pageSize", value, { shouldDirty: true });
              setPage(1);
            }}
          />
        ) : undefined
      }
      items={(data?.invoices ?? []).map((row) => {
        const reference = invoiceReference(
          row,
          tDocument("documents.noReference"),
        );
        const badges = <InvoiceStatusPill row={row} />;
        const meta = (
          <>
            <Span className="font-semibold tabular-nums">
              {money(
                row.status === InvoiceStatus.OPEN ? row.amountDue : row.amount,
                row.currency,
              )}
            </Span>
            {row.dueDate && (
              <Span>
                {t("widget.due")} {formatDocDate(row.dueDate, locale)}
              </Span>
            )}
          </>
        );

        const referenceCell = (
          <Span className="font-semibold whitespace-nowrap">{reference}</Span>
        );
        const dueDateCell = (
          <InvoiceDateCell date={row.dueDate} overdue={row.isOverdue} />
        );
        const amountDueCell = <InvoiceDueAmount row={row} />;
        return {
          id: row.id,
          title: row.customerName ?? reference,
          subtitle: row.customerName
            ? reference
            : (row.companyName ?? undefined),
          badges,
          meta,
          cells: {
            invoiceSequenceNumber: referenceCell,
            customerName: row.customerName ?? "-",
            invoiceDate: formatDocDate(row.invoiceDate, locale),
            dueDate: dueDateCell,
            status: badges,
            amount: money(row.amount, row.currency),
            amountDue: amountDueCell,
          },
          action: isInteractive
            ? {
                label: tDocument(
                  onPick ? "documents.select" : "documents.open",
                  { reference },
                ),
                onClick: () => openDocument(row),
              }
            : undefined,
        };
      })}
      pagination={
        data
          ? {
              total: data.total,
              currentPage: data.currentPage,
              pageCount: data.pageCount,
            }
          : undefined
      }
      onClear={clearFilters}
      onPage={setPage}
    />
  );
}
