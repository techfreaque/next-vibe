"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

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

export function DirectDebitWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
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

  return (
    <AdminForm
      width="wide"
      title={t("overview.title")}
      description={t("overview.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "overview.show" }}
        />
      }
      secondaryActions={
        data?.canManage && data.profile.available ? (
          <Div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={(): void =>
                open("collection", {
                  collectionDate: data.collectionDateOut,
                  preview: true,
                })
              }
            >
              {t("overview.createCollection")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={(): void =>
                open("mandate", { action: MandateAction.SAVE })
              }
            >
              {t("overview.addMandate")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={(): void =>
                open("settings", { creditorId: data.creditorId ?? "" })
              }
            >
              {t("overview.settings")}
            </Button>
          </Div>
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            {!data.profile.available ? (
              <ResultBanner
                variant="warning"
                title={t("overview.notAvailableTitle")}
                message={t("errors.notAvailable", {
                  country: data.profile.country || "-",
                })}
              />
            ) : !data.creditorId || !data.creditorIban ? (
              <ResultBanner
                variant="warning"
                title={t("overview.setupTitle")}
                message={t("overview.setupMessage")}
              />
            ) : null}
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
              <DetailField
                label={t("fields.collectionDate")}
                value={data.collectionDateOut}
              />
              <DetailField
                label={t("fields.itemCount")}
                value={String(included.length)}
              />
              <DetailField
                label={t("fields.total")}
                value={money((includedCents / 100).toFixed(2))}
              />
            </DetailGrid>
            {data.candidates.length > 0 ? (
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
                    date: row.invoiceDate,
                    due: row.dueDate ?? "-",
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
            ) : null}
            <RecordTable
              label={t("fields.mandates")}
              compact={
                <DetailGrid columns={1}>
                  {data.mandates.map((row) => (
                    <DetailField
                      key={row.id}
                      label={`${row.reference} · ${row.partnerName}`}
                      value={`${t(row.scheme)} · ${row.iban} · ${t(row.status)}`}
                    />
                  ))}
                </DetailGrid>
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
                  signed: mandate.signedOn,
                  iban: mandate.iban,
                  last: mandate.lastCollectionOn ?? "-",
                  status: mandatePill(mandate.status),
                  action:
                    data.canManage &&
                    mandate.status === MandateStatus.ACTIVE ? (
                      <Div className="flex flex-wrap gap-1">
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
                    ) : null,
                },
              }))}
            />
            {data.items.length > 0 ? (
              <RecordTable
                label={t("fields.items")}
                compact={
                  <DetailGrid columns={1}>
                    {data.items.map((row) => (
                      <DetailField
                        key={row.id}
                        label={`${row.collectionNumber} · ${row.invoiceNumber}`}
                        value={`${row.partnerName} · ${money(row.amount)} · ${t(row.status)}`}
                      />
                    ))}
                  </DetailGrid>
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
                    action:
                      data.canManage &&
                      item.status === DirectDebitItemStatus.SUBMITTED ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(): void =>
                            open("return", { itemId: item.id })
                          }
                        >
                          {t("overview.markReturned")}
                        </Button>
                      ) : null,
                  },
                }))}
              />
            ) : null}
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("overview.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="collectionDate" field={c.collectionDate} />
      </AdminFormSection>
    </AdminForm>
  );
}
