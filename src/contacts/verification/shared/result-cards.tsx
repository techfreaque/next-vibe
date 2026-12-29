"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { UserCheck } from "next-vibe/ui/components/icons/UserCheck";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { VerificationStatus, type VerificationStatusValue } from "../enum";
import type definition from "../list/definition";
import type { VerificationResultDto } from "./schema";

function statusVariant(
  status: typeof VerificationStatusValue,
): StatusPillVariant {
  switch (status) {
    case VerificationStatus.VERIFIED:
      return "success";
    case VerificationStatus.WARNING:
    case VerificationStatus.NOT_REGISTERED:
      return "danger";
    case VerificationStatus.UNAVAILABLE:
      return "warning";
    case VerificationStatus.MISSING_IDENTIFIER:
      return "info";
    case VerificationStatus.NOT_CONFIGURED:
    default:
      return "muted";
  }
}

/** The outcome of one check as a coloured word. */
export function VerificationStatusPill({
  status,
}: {
  status: typeof VerificationStatusValue;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={status}
      variant={statusVariant(status)}
      label={t(status)}
    />
  );
}

/** Detail rows of one result, only the facts the register returned. */
function useDetailRows(): (
  result: VerificationResultDto,
) => { key: string; label: string; value: string }[] {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const intlLocale = toIntlLocale(locale);
  const day = (value: string | null | undefined): string | null =>
    value ? formatDocDate(value, locale) : null;
  const yesNo = (value: boolean | null | undefined): string | null =>
    typeof value === "boolean"
      ? value
        ? t("details.yes")
        : t("details.no")
      : null;
  return (result) => {
    const d = result.details;
    const rows: { key: string; label: string; value: string }[] = [];
    const add = (
      key: string,
      label: string,
      value: string | null | undefined,
    ): void => {
      if (value !== null && value !== undefined && value !== "") {
        rows.push({ key, label, value });
      }
    };

    add("subject", t("fields.subject"), result.subject);
    add("registryName", t("details.registryName"), d.registryName);
    add("registryAddress", t("details.registryAddress"), d.registryAddress);
    add("nameMatches", t("details.nameMatches"), yesNo(d.nameMatches));
    add("legalForm", t("details.legalForm"), d.legalForm);
    add(
      "registeredSince",
      t("details.registeredSince"),
      day(d.registeredSince),
    );
    add("terminatedOn", t("details.terminatedOn"), day(d.terminatedOn));
    add(
      "unreliablePayer",
      t("details.unreliablePayer"),
      yesNo(d.unreliablePayer),
    );
    add("partnerIban", t("details.partnerIban"), d.partnerIban);
    if (d.publishedIbans) {
      add(
        "publishedIbans",
        t("details.publishedIbans"),
        d.publishedIbans.length > 0
          ? d.publishedIbans.join(", ")
          : t("details.none"),
      );
    }
    add(
      "debtAmount",
      t("details.debtAmount"),
      typeof d.debtAmount === "number"
        ? formatMoney(d.debtAmount, d.debtCurrency ?? "EUR", intlLocale)
        : null,
    );
    add(
      "lastStatementPeriodEnd",
      t("details.lastStatementPeriodEnd"),
      day(d.lastStatementPeriodEnd),
    );
    add(
      "lastStatementFiledOn",
      t("details.lastStatementFiledOn"),
      day(d.lastStatementFiledOn),
    );
    add(
      "statementCount",
      t("details.statementCount"),
      typeof d.statementCount === "number" ? String(d.statementCount) : null,
    );
    add(
      "activeProceedings",
      t("details.activeProceedings"),
      typeof d.activeProceedings === "number"
        ? String(d.activeProceedings)
        : null,
    );
    if (d.proceedings && d.proceedings.length > 0) {
      add(
        "proceedings",
        t("details.proceedings"),
        d.proceedings
          .map((proceeding) =>
            [
              proceeding.reference,
              proceeding.state,
              proceeding.startedOn ? day(proceeding.startedOn) : null,
            ]
              .filter((part) => part)
              .join(", "),
          )
          .join("; "),
      );
    }
    add(
      "consultationNumber",
      t("details.consultationNumber"),
      d.consultationNumber,
    );
    add(
      "notConfiguredReason",
      t("details.notConfiguredReason"),
      d.notConfiguredReason ? t(d.notConfiguredReason) : null,
    );
    add(
      "errorCode",
      t("details.errorCode"),
      d.errorCode?.startsWith("UNEXPECTED_RESPONSE_")
        ? t("details.unreadableResponse")
        : d.errorCode,
    );
    add("sourceDate", t("fields.sourceDate"), day(result.sourceDate));
    add("checkedAt", t("fields.checkedAt"), day(result.checkedAt));
    add("attribution", t("details.attribution"), d.attribution);
    return rows;
  };
}

/** One card per check with its warnings and what the register says. */
export function VerificationResultCards({
  results,
  showPartner,
}: {
  results: readonly VerificationResultDto[];
  showPartner: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const detailRows = useDetailRows();
  if (results.length === 0) {
    return (
      <Div className="rounded-lg border border-dashed bg-card">
        <EmptyBlock
          size="compact"
          icon={<UserCheck className="h-5 w-5" />}
          title={t("check.empty")}
        />
      </Div>
    );
  }
  return (
    <Div className="flex flex-col gap-4">
      {results.map((result) => (
        <SectionGroup
          key={result.id ?? `${result.partnerId}-${result.checkKind}`}
          title={
            showPartner
              ? `${result.partnerName} · ${t(result.checkKind)}`
              : t(result.checkKind)
          }
        >
          <Div className="flex flex-wrap items-center gap-2 pb-2">
            <VerificationStatusPill status={result.status} />
            <StatusPill
              status={result.provider}
              variant="muted"
              label={t(result.provider)}
            />
            {result.stale && (
              <StatusPill
                status="stale"
                variant="warning"
                label={t("fields.stale")}
              />
            )}
          </Div>
          {(result.details.warnings ?? []).map((warning) => (
            <ResultBanner
              key={warning}
              variant="danger"
              title={t(`warnings.${warning}`)}
            />
          ))}
          <DetailGrid>
            {detailRows(result).map((row) => (
              <DetailField key={row.key} label={row.label} value={row.value} />
            ))}
          </DetailGrid>
        </SectionGroup>
      ))}
    </Div>
  );
}
