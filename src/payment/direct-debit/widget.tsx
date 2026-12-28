"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminReport } from "next-vibe/unified-ui/widgets/containers/admin-form/report";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import type { JSX } from "react";

import { countryName } from "@/expenses/travel/use-travel-order";

import type definition from "./definition";
import {
  DirectDebitItemStatus,
  MandateAction,
  MandateStatus,
  type MandateStatusValue,
} from "./enum";

function mandateVariant(
  status: MandateStatusValue,
): "success" | "warning" | "muted" {
  if (status === MandateStatus.ACTIVE) {
    return "success";
  }
  return status === MandateStatus.EXPIRED ? "warning" : "muted";
}

function ibanCell(iban: string): JSX.Element {
  return <Span className="whitespace-nowrap">{iban}</Span>;
}

export function DirectDebitWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const [companyId, collectionDate] = form.watch([
    "companyId",
    "collectionDate",
  ]);
  const money = (amount: string, currency = "EUR"): string =>
    formatMoney(amount, currency, intlLocale);

  const open = (
    target: "mandate" | "settings" | "collection" | "return",
    extra: Record<string, string | boolean>,
  ): void => {
    void (async (): Promise<void> => {
      const def =
        target === "mandate"
          ? await import("./mandate/definition")
          : target === "settings"
            ? await import("./settings/definition")
            : target === "collection"
              ? await import("./collection/definition")
              : await import("./return/definition");
      push(def.default.POST, { data: { companyId, ...extra } });
    })();
  };

  const included = data?.candidates.filter((row) => !row.skipReason) ?? [];
  const includedCents = included.reduce(
    (sum, row) => sum + Math.round(Number(row.amount) * 100),
    0,
  );

  const mandatePill = (status: MandateStatusValue): JSX.Element => (
    <StatusPill
      status={status}
      label={t(status)}
      variant={mandateVariant(status)}
    />
  );

  const day = (date: string): string => formatDocDate(date, locale);
  const mandateActions = (
    mandate: NonNullable<typeof data>["mandates"][number],
  ): JSX.Element | null =>
    data?.canManage && mandate.status === MandateStatus.ACTIVE ? (
      <Div className="flex gap-1">
        <Button
          size="sm"
          variant="outline"
          onClick={(): void =>
            open("mandate", {
              action: MandateAction.SAVE,
              mandateId: mandate.id,
            })
          }
        >
          {t("overview.change")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={(): void =>
            open("mandate", {
              action: MandateAction.REVOKE,
              mandateId: mandate.id,
            })
          }
        >
          {t("overview.revoke")}
        </Button>
      </Div>
    ) : null;
  const itemActions = (
    item: NonNullable<typeof data>["items"][number],
  ): JSX.Element | null =>
    data?.canManage && item.status === DirectDebitItemStatus.SUBMITTED ? (
      <Button
        size="sm"
        variant="ghost"
        onClick={(): void => open("return", { itemId: item.id })}
      >
        {t("overview.markReturned")}
      </Button>
    ) : null;
  const fileButton = (
    row: NonNullable<typeof data>["collections"][number],
  ): JSX.Element | null =>
    data?.canManage && interactive ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={(): void =>
          open("collection", {
            collectionDate: row.collectionDate,
            existingCollectionId: row.id,
          })
        }
      >
        {t("overview.openFile")}
      </Button>
    ) : null;
  const openPaymentSettings = (): void => {
    void (async (): Promise<void> => {
      const def = await import("@/payment/company-settings/definition");
      push(def.default.GET, { data: { companyId } });
    })();
  };
  const ready = Boolean(data?.creditorId && data.creditorIban);
  const manage = interactive && data?.canManage && data.profile.available;

  return (
    <AdminReport
      title={t("overview.title")}
      description={t("overview.description")}
      runFor={companyId ? `${companyId}|${collectionDate ?? ""}` : undefined}
      submit={null}
      actions={
        manage && data ? (
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={(): void =>
                open("settings", { creditorId: data.creditorId ?? "" })
              }
            >
              {t("overview.settings")}
            </Button>
            <Button
              type="button"
              variant={ready ? "outline" : "default"}
              onClick={(): void =>
                open("mandate", { action: MandateAction.SAVE })
              }
            >
              {t("overview.addMandate")}
            </Button>
            {ready ? (
              <Button
                type="button"
                onClick={(): void =>
                  open("collection", {
                    collectionDate: data.collectionDateOut,
                  })
                }
              >
                {t("overview.createCollection")}
              </Button>
            ) : null}
          </>
        ) : undefined
      }
      filters={
        <>
          <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
          <TextFieldWidget
            fieldName="collectionDate"
            field={c.collectionDate}
          />
        </>
      }
    >
      {data ? (
        <Div className="flex flex-col gap-4">
          {!data.profile.available ? (
            <ResultBanner
              variant="warning"
              title={t("overview.notAvailableTitle")}
              message={t("errors.notAvailable", {
                country: countryName(data.profile.country, locale),
              })}
            />
          ) : ready ? null : (
            <ResultBanner
              variant="warning"
              title={t("overview.setupTitle")}
              message={t("overview.setupMessage")}
            >
              {manage ? (
                <Div className="flex flex-wrap gap-2">
                  {data.creditorId ? null : (
                    <Button
                      type="button"
                      size="sm"
                      onClick={(): void => open("settings", { creditorId: "" })}
                    >
                      {t("overview.enterCreditorId")}
                    </Button>
                  )}
                  {data.creditorIban ? null : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={openPaymentSettings}
                    >
                      {t("overview.enterIban")}
                    </Button>
                  )}
                </Div>
              ) : null}
            </ResultBanner>
          )}
          <DetailGrid columns={3}>
            <DetailField
              label={t("fields.creditorId")}
              value={data.creditorId ?? "-"}
            />
            <DetailField
              label={t("fields.creditorIban")}
              value={data.creditorIban ?? "-"}
            />
            <DetailField
              label={t("fields.rules")}
              value={t("overview.rules", {
                notice: data.profile.preNotificationDays,
                lead: data.profile.leadBusinessDays,
                months: data.profile.mandateExpiryMonths,
              })}
            />
          </DetailGrid>
          {data.candidates.length > 0 ? (
            <SectionGroup
              title={t("overview.nextTitle", {
                count: included.length,
                total: money((includedCents / 100).toFixed(2)),
                date: day(data.collectionDateOut),
              })}
            >
              <RecordTable
                label={t("fields.candidates")}
                compact={
                  <DetailGrid columns={1}>
                    {data.candidates.map((row) => (
                      <DetailField
                        key={row.invoiceId}
                        label={`${row.invoiceNumber} · ${row.partnerName}`}
                        value={`${money(row.amount, row.currency)} · ${row.skipReason ? t(row.skipReason) : row.sequenceType ? t(row.sequenceType) : "-"}`}
                      />
                    ))}
                  </DetailGrid>
                }
                columns={[
                  { id: "invoice", label: t("fields.invoiceNumber") },
                  { id: "customer", label: t("fields.partnerId") },
                  { id: "date", label: t("fields.invoiceDate") },
                  { id: "due", label: t("fields.dueDate") },
                  { id: "amount", label: t("fields.amount"), numeric: true },
                  { id: "state", label: t("fields.status") },
                ]}
                rows={data.candidates.map((row) => ({
                  id: row.invoiceId,
                  cells: {
                    invoice: row.invoiceNumber,
                    customer: row.partnerName,
                    date: day(row.invoiceDate),
                    due: row.dueDate ? day(row.dueDate) : "-",
                    amount: money(row.amount, row.currency),
                    state: row.skipReason ? (
                      <StatusPill
                        status="skipped"
                        label={t(row.skipReason)}
                        variant="warning"
                      />
                    ) : (
                      <StatusPill
                        status="included"
                        label={row.sequenceType ? t(row.sequenceType) : ""}
                        variant="success"
                      />
                    ),
                  },
                }))}
              />
            </SectionGroup>
          ) : null}
          {data.collections.length > 0 ? (
            <SectionGroup title={t("fields.collections")}>
              <RecordTable
                label={t("fields.collections")}
                compact={
                  <Div className="divide-y rounded-lg border">
                    {data.collections.map((row) => (
                      <Div key={row.id} className="flex flex-col gap-2 p-3">
                        <Span className="font-medium">
                          {`${row.collectionNumber}, ${day(row.collectionDate)}`}
                        </Span>
                        <Span className="text-sm text-muted-foreground">
                          {t("collection.summary", {
                            count: row.itemCount,
                            total: money(row.total),
                          })}
                        </Span>
                        {fileButton(row)}
                      </Div>
                    ))}
                  </Div>
                }
                columns={[
                  { id: "collection", label: t("fields.collectionNumber") },
                  { id: "date", label: t("fields.collectionDate") },
                  { id: "count", label: t("fields.itemCount"), numeric: true },
                  {
                    id: "returned",
                    label: t("enums.itemStatus.returned"),
                    numeric: true,
                  },
                  { id: "total", label: t("fields.total"), numeric: true },
                  { id: "action", label: "" },
                ]}
                rows={data.collections.map((row) => ({
                  id: row.id,
                  cells: {
                    collection: row.collectionNumber,
                    date: day(row.collectionDate),
                    count: String(row.itemCount),
                    returned: String(row.returnedCount),
                    total: money(row.total),
                    action: fileButton(row),
                  },
                }))}
              />
            </SectionGroup>
          ) : null}
          <SectionGroup title={t("fields.mandates")}>
            <RecordTable
              label={t("fields.mandates")}
              empty={{
                title: t("overview.noMandates"),
                message: t("mandate.description"),
              }}
              compact={
                <Div className="divide-y rounded-lg border">
                  {data.mandates.map((row) => (
                    <Div key={row.id} className="flex flex-col gap-2 p-3">
                      <Div className="flex flex-wrap items-center justify-between gap-2">
                        <Span className="font-medium">{row.partnerName}</Span>
                        {mandatePill(row.status)}
                      </Div>
                      <Span className="text-sm text-muted-foreground">
                        {`${row.reference}, ${row.iban}`}
                      </Span>
                      {mandateActions(row)}
                    </Div>
                  ))}
                </Div>
              }
              columns={[
                { id: "customer", label: t("fields.partnerId") },
                { id: "reference", label: t("fields.reference") },
                { id: "scheme", label: t("fields.scheme") },
                { id: "signed", label: t("fields.signedOn") },
                { id: "iban", label: t("fields.iban") },
                { id: "last", label: t("fields.lastCollection") },
                { id: "status", label: t("fields.status") },
                { id: "action", label: "" },
              ]}
              rows={data.mandates.map((mandate) => ({
                id: mandate.id,
                cells: {
                  customer: mandate.partnerName,
                  reference: mandate.reference,
                  scheme: t(mandate.scheme),
                  signed: day(mandate.signedOn),
                  iban: ibanCell(mandate.iban),
                  last: mandate.lastCollectionOn
                    ? day(mandate.lastCollectionOn)
                    : "-",
                  status: mandatePill(mandate.status),
                  action: mandateActions(mandate),
                },
              }))}
            />
          </SectionGroup>
          {data.items.length > 0 ? (
            <SectionGroup title={t("fields.items")}>
              <RecordTable
                label={t("fields.items")}
                compact={
                  <Div className="divide-y rounded-lg border">
                    {data.items.map((row) => (
                      <Div key={row.id} className="flex flex-col gap-2 p-3">
                        <Span className="font-medium">
                          {`${row.invoiceNumber}, ${row.partnerName}`}
                        </Span>
                        <Span className="text-sm text-muted-foreground">
                          {`${row.collectionNumber}, ${money(row.amount)}, ${t(row.status)}`}
                        </Span>
                        {itemActions(row)}
                      </Div>
                    ))}
                  </Div>
                }
                columns={[
                  { id: "collection", label: t("fields.collectionNumber") },
                  { id: "invoice", label: t("fields.invoiceNumber") },
                  { id: "customer", label: t("fields.partnerId") },
                  { id: "sequence", label: t("fields.sequence") },
                  { id: "amount", label: t("fields.amount"), numeric: true },
                  { id: "status", label: t("fields.status") },
                  { id: "action", label: "" },
                ]}
                rows={data.items.map((item) => ({
                  id: item.id,
                  cells: {
                    collection: item.collectionNumber,
                    invoice: item.invoiceNumber,
                    customer: item.partnerName,
                    sequence: t(item.sequenceType),
                    amount: money(item.amount),
                    status: item.returnReason
                      ? `${t(item.status)} (${item.returnReason})`
                      : t(item.status),
                    action: itemActions(item),
                  },
                }))}
              />
            </SectionGroup>
          ) : null}
        </Div>
      ) : null}
    </AdminReport>
  );
}
