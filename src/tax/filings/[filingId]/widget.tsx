"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { accountingCalendarDay } from "@/chart-of-accounts/shared/calendar-date";

import register from "../definition";
import {
  FilingAction,
  type FilingActionDB,
  FilingKind,
  FilingMode,
  FilingRelation,
  type FilingRelationDB,
  FilingStatus,
} from "../enum";
import type definition from "./definition";
import type { FilingRecord } from "./definition";

export function FilingWidget(): JSX.Element {
  const filing = useWidgetValue<typeof definition.GET>();
  return filing?.id ? (
    <FilingSheet filing={filing} />
  ) : (
    <WidgetShell layout="page">
      <FormAlertWidget field={{}} />
      <LoadingBlock />
    </WidgetShell>
  );
}

/** One filing: what it is, how far it got, and the next step. */
/** A line of the sheet, left out while it has no value. */
function optional(
  id: string,
  label: string,
  value: JSX.Element | string | null,
): { id: string; label: string; value: JSX.Element | string }[] {
  return value ? [{ id, label, value }] : [];
}

function FilingSheet({ filing }: { filing: FilingRecord }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const recordPage = useRecordPage();
  const canOpenReport = user.roles.some(
    (role) =>
      role === UserRole.ADMIN ||
      role === UserRole.PARTNER_ADMIN ||
      (filing.kind !== FilingKind.STATEMENTS &&
        role === UserRole.PARTNER_EMPLOYEE),
  );
  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const openAction = (action: (typeof FilingActionDB)[number]): void =>
    navigation.push(register.PATCH, {
      data: {
        companyId: filing.companyId,
        filingId: filing.id,
        action,
        artifactSha256: filing.artifactSha256,
      },
      popNavigationOnSuccess: action === FilingAction.CONFIRM ? 1 : undefined,
    });
  const openFollowUp = (relation: (typeof FilingRelationDB)[number]): void =>
    navigation.push(register.POST, {
      data: {
        companyId: filing.companyId,
        kind: filing.kind,
        mode: filing.mode,
        period: filing.period ?? undefined,
        periodFrom: filing.period === null ? filing.periodFrom : undefined,
        periodTo: filing.period === null ? filing.periodTo : undefined,
        formCode:
          filing.kind === FilingKind.CONTROL ? undefined : filing.formCode,
        previousId: filing.id,
        relation,
      },
    });
  const openReport = (): void => {
    if (filing.kind === FilingKind.STATEMENTS) {
      void import("@/chart-of-accounts/reports/statutory-statements/definition").then(
        ({ default: report }) =>
          navigation.push(report.GET, {
            data: {
              companyId: filing.companyId,
              from: accountingCalendarDay(filing.periodFrom),
              to: accountingCalendarDay(filing.periodTo),
            },
          }),
      );
    } else if (filing.period) {
      const period = filing.period;
      void import("../../vat-return/definition").then(({ default: report }) =>
        navigation.push(report.GET, {
          data: { companyId: filing.companyId, period },
        }),
      );
    }
  };
  const openFiling = (filingId: string): void => {
    void import("./definition").then(({ default: record }) =>
      navigation.push(record.GET, { urlPathParams: { filingId } }),
    );
  };
  const openReceipt = (): void => {
    void import("../original/definition").then(({ default: original }) =>
      navigation.push(original.GET, {
        data: { companyId: filing.companyId, filingId: filing.id },
      }),
    );
  };

  const { status, mode, successorId } = filing;
  const manual = mode === FilingMode.MANUAL;
  const steps = [
    {
      label: t("actions.confirm"),
      show: !successorId && status === FilingStatus.DOWNLOADED,
      run: (): void => openAction(FilingAction.CONFIRM),
    },
    {
      label: t("actions.simulate"),
      show: !successorId && !manual && status === FilingStatus.DRAFT,
      run: (): void => openAction(FilingAction.SIMULATE),
    },
    {
      label: t("actions.export"),
      show: manual && (!successorId || status !== FilingStatus.DRAFT),
      run: (): void => openAction(FilingAction.EXPORT),
    },
    {
      label: t("original.title"),
      show: Boolean(filing.receiptName),
      run: openReceipt,
    },
    {
      label: t("actions.replace"),
      show: !successorId,
      run: (): void => openFollowUp(FilingRelation.REPLACEMENT),
    },
    {
      label: t("actions.correct"),
      show: !successorId && status === FilingStatus.CONFIRMED,
      run: (): void => openFollowUp(FilingRelation.CORRECTION),
    },
  ].filter(({ show }) => show && filing.canOperate);
  // The next thing to do is the blue button, unless nothing is left to do.
  const done =
    status === FilingStatus.CONFIRMED || status === FilingStatus.SIMULATED;
  const buttons = interactive ? (
    <>
      {steps.map(({ label, run }, index) => (
        <Button
          key={label}
          type="button"
          size="sm"
          variant={index === 0 && !done ? "default" : "outline"}
          onClick={run}
        >
          {label}
        </Button>
      ))}
      {canOpenReport && (
        <Button type="button" size="sm" variant="outline" onClick={openReport}>
          {t("actions.report")}
        </Button>
      )}
    </>
  ) : null;

  const link = (label: string, run: () => void): JSX.Element | string =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start whitespace-normal p-0 text-left"
        onClick={run}
      >
        {label}
      </Button>
    ) : (
      label
    );
  const event = (
    id: string,
    label: string,
    at: string | null,
    by: string | null,
  ): { id: string; label: string; value: string }[] =>
    at
      ? [
          {
            id,
            label,
            value: [time.format(new Date(at)), by].filter(Boolean).join(" · "),
          },
        ]
      : [];
  const day = (value: string | null): string | null =>
    value ? formatDocDate(value, locale) : null;

  const pages = [
    {
      label: filing.portalName,
      url: manual ? filing.portalUrl : null,
    },
    { label: t("actions.guide"), url: filing.portalGuide },
    { label: t("actions.form"), url: filing.formUrl },
  ];

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={filing.name}
        subtitle={`${filing.formCode}${filing.formVariant ? ` (${filing.formVariant})` : ""} · ${t(mode)}`}
        badges={
          <StatusPill
            status={status}
            variant={done ? "success" : "warning"}
            label={t(status)}
          />
        }
      />
      <FormAlertWidget field={{}} />
      {status === FilingStatus.DOWNLOADED && (
        <P className="text-sm text-muted-foreground">
          {t("actions.exportHelp")}
        </P>
      )}
      {status === FilingStatus.SIMULATED && (
        <P className="text-sm text-muted-foreground">
          {t("actions.simulationHelp")}
        </P>
      )}
      {status === FilingStatus.CONFIRMED && (
        <P className="text-sm text-muted-foreground">
          {t("actions.confirmedHelp")}
        </P>
      )}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("record.history")}
          fields={[
            {
              id: "period",
              label: t("fields.period"),
              value: `${formatDocDate(filing.periodFrom, locale)} – ${formatDocDate(filing.periodTo, locale)}`,
            },
            ...event(
              "created",
              t("fields.created"),
              filing.createdAt,
              filing.createdByName,
            ),
            ...event(
              "downloaded",
              t("fields.downloaded"),
              filing.downloadedAt,
              filing.downloadedByName,
            ),
            ...optional(
              "submitted",
              t("fields.submitted"),
              day(filing.submittedOn),
            ),
            ...optional(
              "acknowledged",
              t("fields.acknowledged"),
              day(filing.acknowledgedOn),
            ),
            ...event(
              "resolved",
              t("fields.resolved"),
              filing.resolvedAt,
              filing.resolvedByName,
            ),
            ...optional("issuer", t("fields.issuer"), filing.receiptIssuer),
            ...optional(
              "reference",
              t("fields.reference"),
              filing.receiptReference,
            ),
            ...optional(
              "simulation",
              t("fields.simulation"),
              filing.sandboxReference,
            ),
            ...(filing.relation && filing.previousId
              ? optional(
                  "previous",
                  t(filing.relation),
                  link(t("record.title"), () =>
                    openFiling(filing.previousId ?? ""),
                  ),
                )
              : []),
            ...(successorId
              ? optional(
                  "successor",
                  t("fields.successor"),
                  link(t("record.title"), () => openFiling(successorId)),
                )
              : []),
          ]}
        />
        <RecordFieldGroup
          title={t("record.file")}
          fields={[
            {
              id: "artifact",
              label: t("fields.artifact"),
              value: filing.artifactName,
            },
            {
              id: "source",
              label: t("fields.source"),
              value: t(filing.source),
            },
            ...optional(
              "formFrom",
              t("fields.formFrom"),
              day(filing.formValidFrom),
            ),
            ...optional("formTo", t("fields.formTo"), day(filing.formValidTo)),
            {
              id: "sha256",
              label: t("fields.sha256"),
              value: filing.artifactSha256,
            },
          ]}
        />
      </RecordFieldGroups>
      {interactive && (
        <Div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {pages.map(({ label, url }) =>
            url && label ? (
              <ExternalLink
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                {label}
              </ExternalLink>
            ) : null,
          )}
        </Div>
      )}
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView locale={locale} title={filing.name} buttons={buttons}>
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {buttons ? <Div className="flex flex-wrap gap-2">{buttons}</Div> : null}
      {sheet}
    </WidgetShell>
  );
}
