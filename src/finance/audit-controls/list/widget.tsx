"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import type { AuditFindingSeverity, AuditFindingStatus } from "../enum";
import { severityVariants, statusVariants } from "../shared/variants";
import type definition from "./definition";

function SeverityPill({
  severity,
}: {
  severity: AuditFindingSeverity;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={severity}
      variant={severityVariants[severity]}
      label={t(`severity.${severity}`)}
    />
  );
}

function FindingStatusPill({
  status,
}: {
  status: AuditFindingStatus;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={status}
      variant={statusVariants[status]}
      label={t(`status.${status}`)}
    />
  );
}

export function AuditControlsListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const rows = new Map(data?.findings.map((row) => [row.id, row]));
  const scan = (): void => {
    const today = new Date().toISOString().slice(0, 10);
    void import("../scan/definition").then(({ default: definitions }) =>
      push(definitions.POST, {
        data: {
          companyId: form.getValues("companyId"),
          periodFrom: `${today.slice(0, 4)}-01-01`,
          periodTo: today,
        },
      }),
    );
  };
  return (
    <CollectionButtons
      allowed={data?.canWrite === true}
      main={{ label: t("list.scanAction"), onClick: scan }}
      summary={data?.view && <SenseDashboardWidget inline />}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (row && column === "severity") {
          return <SeverityPill severity={row.severity} />;
        }
        return row && column === "status" ? (
          <FindingStatusPill status={row.status} />
        ) : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

function pills(
  severity: AuditFindingSeverity,
  status: AuditFindingStatus,
): JSX.Element {
  return (
    <>
      <SeverityPill severity={severity} />
      <FindingStatusPill status={status} />
    </>
  );
}

/** The findings as an answer in a chat; the app shows the shared list. */
export function AuditControlsListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const findings = data?.findings ?? [];
  return (
    <>
      {data?.view && <SenseDashboardWidget inline />}
      <CollectionResult
        title={t("list.titleShort")}
        description={t("list.description")}
        empty={t("list.empty")}
        emptyHint={t("list.emptyHint")}
        rows={findings.map((row) => ({
          id: row.id,
          title: row.title,
          facts: [row.summary, formatDocDate(row.detectedAt, locale)],
          badges: pills(row.severity, row.status),
        }))}
      />
    </>
  );
}
