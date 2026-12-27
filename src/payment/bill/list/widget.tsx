"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import type { WidgetData } from "next-vibe/core/utils/json";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { FilePlus } from "next-vibe/ui/components/icons/FilePlus";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useDirectoryHistory } from "next-vibe/unified-ui/hooks/use-directory-history";
import { useCollectionPage } from "next-vibe/unified-ui/templates/collection";
import { formatCollectionAmount } from "next-vibe/unified-ui/templates/collection/format-collection-amount";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { currentCollectionExport } from "next-vibe/unified-ui/templates/collection/model";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { CollectionWorkspace } from "next-vibe/unified-ui/templates/collection/workspace";
import { ControlPanelActionsMenu } from "next-vibe/unified-ui/templates/control-panel";
import {
  pickerDateFromUtcDay,
  utcDayFromPickerDate,
} from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, type ReactNode, useState } from "react";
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
import { scopedTranslation as uploadTranslation } from "@/finance/supplier-evidence/upload/i18n";

import { BillStatus, BillStatusDB } from "../../enum";
import { BillDuplicateEvidence } from "../duplicate-evidence";
import { scopedTranslation as paymentBatchTranslation } from "../payment-batch/i18n";
import {
  billCollectionDestination,
  billCollectionRow,
  billCollectionScope,
} from "./collection";
import definition from "./definition";

type Row = (typeof definition.GET.types.ResponseOutput)["bills"][number];

function BillEntryActions({
  companyId,
  onCreate,
}: {
  companyId?: string;
  onCreate: () => void;
}): JSX.Element {
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: uploadT } = uploadTranslation.scopedT(useWidgetLocale());
  const openUpload = (): void => {
    void import("@/finance/supplier-evidence/upload/definition").then(
      ({ default: upload }) =>
        push(upload.POST, {
          data: companyId ? { companyId } : undefined,
        }),
    );
  };

  return (
    <Div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" onClick={openUpload}>
        {uploadT("titleShort")}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={onCreate}>
        <FilePlus className="h-4 w-4" />
        {t("widget.newBill")}
      </Button>
    </Div>
  );
}

export function BillListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const collectionPage = useCollectionPage();
  const response = useWidgetResponse();
  const isFetching = useWidgetEndpointMutations()?.read?.isFetching ?? false;
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const openRelated = useRelatedEntityNavigation();
  const rememberList = useDocumentListHistory("payment-bill-list");
  const t = useWidgetTranslation<typeof definition.GET>();
  const tDocument = useDocumentListCopy();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const canOpenMailBills =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const onPick = usePickerCallback<Row>();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");
  const collection = form.watch("collection");
  const dueInSevenDays = form.watch("dueInSevenDays");
  const needsReview = form.watch("needsReview");
  const dateFrom = form.watch("dateFrom");
  const dateTo = form.watch("dateTo");
  const duplicateReview = form.watch("duplicateReview");
  const [showScheduled, setShowScheduled] = useState(false);
  const preserveCollection = useDirectoryHistory("payment-bill-list", () => {
    const values = form.getValues();
    return {
      ...values,
      collection: {
        sort: values.collection?.sort,
        columns: values.collection?.columns,
      },
    };
  });
  const { field: searchField } = useController({
    control: form.control,
    name: "search",
  });
  const { field: statusField } = useController({
    control: form.control,
    name: "status",
  });
  const money = (amount: number | string, currency: string): string =>
    formatMoney(amount, currency, locale);

  const rememberFilters = (page: number): void => {
    const values = form.getValues();
    rememberList({
      search: values.search,
      status: values.status,
      companyId: values.companyId,
      dateFrom: values.dateFrom,
      dateTo: values.dateTo,
      needsReview: values.needsReview ? "true" : undefined,
      page,
      pageSize: values.pageSize,
    });
  };

  const setPage = (page: number, exporting = false): void => {
    if (!exporting && form.getValues("collection.export")) {
      form.setValue("collection.export", undefined, { shouldDirty: true });
    }
    form.setValue("page", page, { shouldDirty: true });
    if (collectionPage) {
      preserveCollection();
    } else {
      rememberFilters(page);
    }
  };

  const clearFilters = (): void => {
    form.reset({ page: 1, pageSize: data?.pageSizeApplied ?? 20 });
    setPage(1);
  };

  const setBillDate = (
    field: "dateFrom" | "dateTo",
    day: Date | undefined,
  ): void => {
    form.setValue(
      field,
      utcDayFromPickerDate(day)?.toISOString().slice(0, 10),
      {
        shouldDirty: true,
      },
    );
    setPage(1);
  };

  const reviewFilters = (
    <Div className="flex flex-wrap items-end gap-2">
      <Div className="flex flex-col gap-1">
        <Span className="text-sm">{t("collection.dateFrom")}</Span>
        <DatePicker
          aria-label={t("collection.dateFrom")}
          locale={locale}
          value={pickerDateFromUtcDay(dateFrom)}
          onChange={(date) => setBillDate("dateFrom", date)}
        />
      </Div>
      <Div className="flex flex-col gap-1">
        <Span className="text-sm">{t("collection.dateTo")}</Span>
        <DatePicker
          aria-label={t("collection.dateTo")}
          locale={locale}
          value={pickerDateFromUtcDay(dateTo)}
          onChange={(date) => setBillDate("dateTo", date)}
        />
      </Div>
      <Button
        type="button"
        variant={needsReview ? "default" : "outline"}
        aria-pressed={Boolean(needsReview)}
        onClick={() => {
          form.setValue("needsReview", needsReview ? undefined : true, {
            shouldDirty: true,
          });
          setPage(1);
        }}
      >
        {t("collection.needsReview")}
      </Button>
    </Div>
  );

  const createDocument = (): void => {
    rememberFilters(data?.currentPage ?? 1);
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("../create/definition"),
        import("../[billId]/get/definition"),
      ]);
      push(createDef.default.POST, {
        renderInModal: false,
        data: data?.selectedCompanyId
          ? { companyId: data.selectedCompanyId }
          : undefined,
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({ billId: responseData.id }),
        },
      });
    })();
  };

  const reviewIncoming = (): void => {
    rememberFilters(data?.currentPage ?? 1);
    openRelated(
      () =>
        import("@/messenger/system-mailbox/bills/definition").then(
          (module) => module.default.GET,
        ),
      { data: { companyId: data?.selectedCompanyId ?? companyId } },
    );
  };

  const openDocument = (row: Row): void => {
    if (onPick) {
      onPick(row);
      return;
    }
    if (collectionPage) {
      preserveCollection();
    } else {
      rememberFilters(data?.currentPage ?? 1);
    }
    openRelated(
      () =>
        import("../[billId]/get/definition").then(
          (module) => module.default.GET,
        ),
      {
        urlPathParams: billCollectionDestination(row),
      },
    );
  };

  const companyPicker = (
    <Div className="flex min-w-0 flex-wrap items-center gap-2">
      <DocumentScopePicker
        kind="company"
        value={companyId ?? data?.selectedCompanyId ?? undefined}
        appliedLabel={data?.selectedCompanyName}
        onSelect={(id) => {
          form.setValue("companyId", id, { shouldDirty: true });
          setPage(1);
        }}
        onClear={
          companyId
            ? (): void => {
                form.setValue("companyId", undefined, {
                  shouldDirty: true,
                });
                setPage(1);
              }
            : undefined
        }
      />
    </Div>
  );
  const toggleDuplicates = (): void => {
    form.setValue("duplicateReview", duplicateReview ? undefined : true, {
      shouldDirty: true,
    });
    setPage(1);
  };

  if (duplicateReview || data?.duplicateReport) {
    const report = data?.duplicateReport;
    const scheduled = data?.scheduledDuplicateReport;
    const displayed = showScheduled && scheduled ? scheduled : report;
    const page = data?.currentPage ?? 1;
    return (
      <WidgetShell layout="page">
        <P className="text-lg font-semibold">{t("duplicates.report")}</P>
        {isInteractive && (
          <Div className="flex flex-wrap items-center gap-2">
            {companyPicker}
            {scheduled && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowScheduled(!showScheduled)}
              >
                {t(
                  showScheduled ? "duplicates.current" : "duplicates.scheduled",
                )}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleDuplicates}
            >
              {t("duplicates.backToBills")}
            </Button>
          </Div>
        )}
        <FormAlertWidget field={{}} />
        {scheduled && (
          <P className="text-sm text-muted-foreground">
            {t("duplicates.lastScheduled", {
              when: formatDate(new Date(scheduled.reviewedAt), locale, "PPp"),
            })}
          </P>
        )}
        {isFetching ? (
          <P>{t("widget.loading")}</P>
        ) : displayed ? (
          <BillDuplicateEvidence pairs={displayed.pairs} />
        ) : !data?.selectedCompanyId && response?.success !== false ? (
          <P>{t("duplicates.chooseCompany")}</P>
        ) : null}
        {showScheduled && scheduled?.hasMore && (
          <P className="text-sm text-muted-foreground">
            {t("duplicates.moreScheduled")}
          </P>
        )}
        {isInteractive &&
          (!showScheduled || !scheduled) &&
          report &&
          (page > 1 || report.hasMore) && (
            <Div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isFetching || page === 1}
                onClick={() => setPage(page - 1)}
              >
                {t("duplicates.previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isFetching || !report.hasMore}
                onClick={() => setPage(page + 1)}
              >
                {t("duplicates.next")}
              </Button>
            </Div>
          )}
      </WidgetShell>
    );
  }

  const createButtons =
    isInteractive && !onPick ? (
      <Div className="flex flex-wrap gap-2">
        {data?.canReviewDuplicates && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleDuplicates}
          >
            {t("duplicates.report")}
          </Button>
        )}
        {canOpenMailBills && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reviewIncoming}
          >
            {t("widget.incomingBills")}
          </Button>
        )}
        <BillEntryActions
          companyId={data?.selectedCompanyId ?? companyId}
          onCreate={createDocument}
        />
      </Div>
    ) : undefined;

  const parsedInput = definition.GET.requestSchema.safeParse(form.getValues());
  if (
    collectionPage &&
    isInteractive &&
    onSubmit &&
    !onPick &&
    data &&
    parsedInput.success
  ) {
    const { t: copy } = collectionTranslation.scopedT(locale);
    const numbers = new Intl.NumberFormat(toIntlLocale(locale));
    const input = parsedInput.data;
    const sourceScope = billCollectionScope(input);
    const dateScope = [
      ...(dateFrom
        ? [
            [t("collection.dateFrom"), formatDocDate(dateFrom, locale)].join(
              " ",
            ),
          ]
        : []),
      ...(dateTo
        ? [[t("collection.dateTo"), formatDocDate(dateTo, locale)].join(" ")]
        : []),
    ];
    return (
      <CollectionWorkspace
        viewId="payment-bill-list"
        companyId={data.selectedCompanyId ?? undefined}
        scopeKey={JSON.stringify([sourceScope, data.collectionCompanyIds])}
        locale={locale}
        question={copy("billsQuestion")}
        summary={copy("billsCount", { count: numbers.format(data.totalCount) })}
        scope={[
          data.selectedCompanyName
            ? copy("companyScope", { name: data.selectedCompanyName })
            : copy("authorizedCompanies"),
          ...(dateScope.length > 0 ? dateScope : [copy("allDates")]),
          ...(dueInSevenDays ? [t("collection.dueWeek")] : []),
          ...(needsReview ? [t("collection.needsReview")] : []),
          "UTC",
        ]}
        totals={
          data.collectionTotals && {
            label: copy("billed"),
            values: data.collectionTotals,
          }
        }
        views={(definition.GET.ui?.savedViews ?? []).map((preset) => {
          const filter = preset.filters[0];
          const value =
            filter?.column === "status" && filter.operator === "equals"
              ? filter.value
              : undefined;
          const state = BillStatusDB.find((option) => option === value);
          const due = preset.id === "due-week";
          const review = preset.id === "needs-review";
          const active =
            Boolean(dueInSevenDays) === due &&
            Boolean(needsReview) === review &&
            statusField.value === state;
          return {
            id: preset.id,
            label: t(preset.title),
            active,
            count: active ? data.totalCount : undefined,
            apply: () => {
              form.setValue("dueInSevenDays", due || undefined, {
                shouldDirty: true,
              });
              form.setValue("needsReview", review || undefined, {
                shouldDirty: true,
              });
              statusField.onChange(state);
              form.setValue(
                "collection",
                { sort: preset.sort, columns: collection?.columns },
                { shouldDirty: true },
              );
              setPage(1);
            },
          };
        })}
        rows={data.bills.map((row) => {
          const table = billCollectionRow(row);
          const amount = {
            currency: row.currency,
            amount: row.billTotal.toFixed(4),
          };
          const shownAmount = formatCollectionAmount(amount, locale);
          const reference = row.billNumber ?? row.supplierName;
          const status = t(row.status);
          const billDate = formatDocDate(row.billDate, locale);
          const dueDate = row.dueDate && formatDocDate(row.dueDate, locale);
          const statusPill = (
            <StatusPill
              label={status}
              status={row.status}
              variant={documentStatusVariant(row.status, {
                overdue: row.isOverdue,
              })}
            />
          );
          return {
            record: { recordOf: "bill", id: row.id },
            title: reference,
            detail:
              row.openAmount !== null &&
              row.openAmount > 0 &&
              row.openAmount < row.billTotal
                ? `${row.supplierName} · ${shownAmount} · ${t(
                    "get.response.openShort",
                    {
                      amount: formatCollectionAmount(
                        {
                          currency: row.currency,
                          amount: row.openAmount.toFixed(4),
                        },
                        locale,
                      ),
                    },
                  )}`
                : `${row.supplierName} · ${shownAmount}`,
            amount,
            table: {
              ...table,
              cells: {
                ...table.cells,
                reference,
                status,
                billed: billDate,
                due: dueDate,
                amount: shownAmount,
              },
            },
            facts: [
              { label: t("get.response.id"), value: row.id },
              { label: t("companyId.label"), value: row.companyName },
              {
                label: t("get.response.status"),
                value: statusPill,
              },
              { label: t("get.response.billDate"), value: billDate },
              ...(dueDate
                ? [{ label: t("get.response.dueDate"), value: dueDate }]
                : []),
            ],
            open: () => openDocument(row),
          };
        })}
        columns={[
          { id: "reference", label: t("get.response.billNumber") },
          { id: "supplier", label: t("get.response.supplierName") },
          {
            id: "company",
            label: t("companyId.label"),
            sortable: false,
            defaultHidden: true,
          },
          { id: "billed", label: t("get.response.billDate"), nowrap: true },
          { id: "due", label: t("get.response.dueDate"), nowrap: true },
          { id: "status", label: t("get.response.status"), nowrap: true },
          { id: "amount", label: t("get.response.billTotal"), numeric: true },
          {
            id: "currency",
            label: t("get.response.currency"),
            defaultHidden: true,
          },
          { id: "id", label: t("get.response.id"), defaultHidden: true },
        ]}
        result={{
          total: data.totalCount,
          ...currentCollectionExport(
            data.collectionExport,
            collection,
            sourceScope,
          ),
        }}
        pageSize={data.pageSizeApplied}
        query={{
          ...collection,
          search: searchField.value ?? "",
          page: data.currentPage,
        }}
        onQueryChange={(next) => {
          searchField.onChange(next.search || undefined);
          form.setValue(
            "collection",
            { sort: next.sort, columns: next.columns, export: next.export },
            { shouldDirty: true },
          );
          setPage(next.page ?? 1, Boolean(next.export));
        }}
        searchField={{
          label: t("search.label"),
          placeholder: t("search.placeholder"),
          maxLength: 160,
        }}
        filters={
          <Div className="flex min-w-0 flex-col gap-2">
            {companyPicker}
            {reviewFilters}
            <DocumentStatusTabs
              allLabel={t("status.placeholder")}
              selected={statusField.value}
              options={BillStatusDB.map((status) => ({
                status,
                label: t(status),
              }))}
              onSelect={(value) => {
                statusField.onChange(value);
                if (dueInSevenDays) {
                  form.setValue("dueInSevenDays", undefined, {
                    shouldDirty: true,
                  });
                }
                setPage(1);
              }}
            />
            {data.hasFilters && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="self-start"
                onClick={clearFilters}
              >
                {tDocument("documents.clear")}
              </Button>
            )}
          </Div>
        }
        buttons={createButtons}
        loading={
          isFetching ||
          Boolean(data.collectionScope && data.collectionScope !== sourceScope)
        }
        exportError={response?.success === false}
        selectionMode="multiple"
      />
    );
  }
  return (
    <DocumentList
      title={t("widget.title")}
      backLabel={t("widget.back")}
      loadingLabel={t("widget.loading")}
      emptyTitle={t("widget.empty.title")}
      emptyHint={onPick ? undefined : t("widget.empty.hint")}
      filterLabel={t("widget.filters")}
      filtered={Boolean(
        statusField.value ||
        searchField.value?.trim() ||
        dateFrom ||
        dateTo ||
        needsReview,
      )}
      activeFilters={Boolean(
        companyId ||
        searchField.value?.trim() ||
        dateFrom ||
        dateTo ||
        needsReview,
      )}
      scopeSummary={data?.selectedCompanyName}
      selecting={Boolean(onPick)}
      statusTabs={
        isInteractive && onSubmit ? (
          <DocumentStatusTabs
            allLabel={t("status.placeholder")}
            selected={statusField.value}
            options={BillStatusDB.map((option) => ({
              status: option,
              label: t(option),
            }))}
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
            {companyPicker}
            {reviewFilters}
          </>
        ) : undefined
      }
      create={createButtons}
      columns={[
        { id: "billNumber", label: t("get.response.billNumber") },
        { id: "supplierName", label: t("get.response.supplierName") },
        { id: "billDate", label: t("get.response.billDate") },
        { id: "dueDate", label: t("get.response.dueDate") },
        { id: "status", label: t("get.response.status") },
        { id: "billTotal", label: t("get.response.billTotal"), numeric: true },
      ]}
      pageSize={
        isInteractive && onSubmit ? (
          <DocumentPageSize
            label={t("pageSize.label")}
            value={data?.pageSizeApplied ?? 20}
            onChange={(value) => {
              form.setValue("pageSize", value, { shouldDirty: true });
              setPage(1);
            }}
          />
        ) : undefined
      }
      items={(data?.bills ?? []).map((row) => {
        const reference = row.billNumber ?? tDocument("documents.noReference");
        const badges = (
          <StatusPill
            status={t(row.status)}
            variant={documentStatusVariant(row.status, {
              overdue: row.isOverdue,
            })}
          />
        );
        const meta = (
          <>
            <Span className="font-semibold">
              {money(row.billTotal, row.currency)}
            </Span>
            {row.companyName && <Span>{row.companyName}</Span>}
            {row.dueDate && (
              <Span>
                {t("widget.due")} {formatDocDate(row.dueDate, locale)}
              </Span>
            )}
            {row.isOverdue && (
              <Span className="text-destructive">{t("widget.overdue")}</Span>
            )}
          </>
        );

        const referenceCell = (
          <Span className="font-semibold whitespace-nowrap">{reference}</Span>
        );
        const dueDateCell = row.dueDate ? (
          <Span
            className={
              row.isOverdue
                ? "text-destructive whitespace-nowrap"
                : "whitespace-nowrap"
            }
          >
            {formatDocDate(row.dueDate, locale)}
          </Span>
        ) : (
          "-"
        );
        return {
          id: row.id,
          title: reference,
          subtitle: row.supplierName,
          badges,
          meta,
          cells: {
            billNumber: referenceCell,
            supplierName: row.supplierName,
            billDate: formatDocDate(row.billDate, locale),
            dueDate: dueDateCell,
            status: badges,
            billTotal: money(row.billTotal, row.currency),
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
      pageAmounts={[
        {
          column: "billTotal",
          label: t("get.response.billTotal"),
          values: (data?.bills ?? []).map((row) => ({
            currency: row.currency,
            amount: row.billTotal,
          })),
        },
      ]}
      pagination={
        data
          ? {
              total: data.totalCount,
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

/**
 * Bills in /tools: the shared collection workspace with the bill buttons,
 * status pills and red overdue dates. Duplicate review keeps its report view.
 */
export function BillCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const openRelated = useRelatedEntityNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const tDocument = useDocumentListCopy();
  const locale = useWidgetLocale();
  const { t: batchT } = paymentBatchTranslation.scopedT(locale);
  const user = useWidgetUser();
  const duplicateReview = form.watch("duplicateReview");
  if (duplicateReview || data?.duplicateReport) {
    return <BillListWidget />;
  }
  const bills = new Map<string, Row>(
    (data?.bills ?? []).map((row) => [row.id, row]),
  );
  const findBill = (row: Record<string, WidgetData>): Row | undefined =>
    typeof row.id === "string" ? bills.get(row.id) : undefined;
  const companyId = data?.selectedCompanyId ?? form.watch("companyId");
  const createBill = (): void => {
    void (async (): Promise<void> => {
      const [createDef, getDef] = await Promise.all([
        import("../create/definition"),
        import("../[billId]/get/definition"),
      ]);
      push(createDef.default.POST, {
        renderInModal: false,
        data: companyId ? { companyId } : undefined,
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({ billId: responseData.id }),
        },
      });
    })();
  };
  const reviewIncoming = (): void => {
    openRelated(
      () =>
        import("@/messenger/system-mailbox/bills/definition").then(
          (module) => module.default.GET,
        ),
      { data: { companyId } },
    );
  };
  const openDuplicates = (): void => {
    form.setValue("duplicateReview", true, { shouldDirty: true });
    form.setValue("page", 1, { shouldDirty: true });
    onSubmit?.();
  };
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  return (
    <CollectionSlots
      selectionActions={(keys) => {
        if (!companyId || !data?.canReviewDuplicates || !keys.length) {
          return [];
        }
        const first = bills.get(keys[0] ?? "");
        if (
          !first ||
          !keys.every((key) => {
            const bill = bills.get(key);
            return (
              bill?.companyId === companyId &&
              bill.currency === first.currency &&
              bill.status === BillStatus.APPROVED &&
              (bill.openAmount ?? 0) > 0
            );
          })
        ) {
          return [];
        }
        return [
          {
            id: "prepare-payment-batch",
            label: batchT("create.titleShort"),
            run: (): void => {
              void import("../payment-batch/create/definition").then(
                ({ default: batch }) => {
                  push(batch.POST, {
                    data: { companyId, selectedBillIds: [...keys] },
                  });
                  return undefined;
                },
              );
            },
          },
        ];
      }}
      buttons={<BillEntryActions companyId={companyId} onCreate={createBill} />}
      toolbarLeading={
        <ControlPanelActionsMenu
          locale={locale}
          actions={[
            ...(isAdmin
              ? [
                  {
                    id: "incoming",
                    label: t("widget.incomingBills"),
                    run: reviewIncoming,
                  },
                ]
              : []),
            ...(data?.canReviewDuplicates
              ? [
                  {
                    id: "duplicates",
                    label: t("duplicates.report"),
                    run: openDuplicates,
                  },
                ]
              : []),
          ]}
        />
      }
      rowTitle={(row) => {
        const bill = findBill(row);
        return bill && (bill.billNumber ?? tDocument("documents.noReference"));
      }}
      rowDetail={(row) => {
        const bill = findBill(row);
        return (
          bill &&
          `${bill.supplierName} · ${formatMoney(bill.billTotal, bill.currency, locale)}`
        );
      }}
      renderCell={(...[column, , row]) => {
        const bill = findBill(row);
        if (!bill) {
          return undefined;
        }
        switch (column) {
          case "billNumber":
            return (
              <Span className="font-semibold whitespace-nowrap">
                {bill.billNumber ?? tDocument("documents.noReference")}
              </Span>
            );
          case "dueDate":
            return bill.dueDate ? (
              <Span
                className={
                  bill.isOverdue
                    ? "text-destructive whitespace-nowrap tabular-nums"
                    : "whitespace-nowrap tabular-nums"
                }
              >
                {formatDocDate(bill.dueDate, locale)}
              </Span>
            ) : undefined;
          case "status":
            return (
              <StatusPill
                status={t(bill.status)}
                variant={documentStatusVariant(bill.status, {
                  overdue: bill.isOverdue,
                })}
              />
            );
          case "openAmount":
            // Paid and draft bills have nothing open: show nothing, not 0.
            return bill.openAmount === null || bill.openAmount <= 0 ? (
              <Span className="text-muted-foreground/60">-</Span>
            ) : undefined;
          default:
            return undefined;
        }
      }}
    >
      {children}
    </CollectionSlots>
  );
}
