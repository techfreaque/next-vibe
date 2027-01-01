"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Download } from "next-vibe/ui/components/icons/Download";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { saveFile } from "@/chart-of-accounts/datev/export/widget";
import { JournalEntryStatus } from "@/chart-of-accounts/enum";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import type definition from "./definition";
import type { TaxAuditResponseOutput } from "./definition";
import exportDefinition from "./export/definition";
import type { AuditCheck, auditParts } from "./model";

/** Books are kept for ten years, and the running one can be audited too. */
const YEARS_SHOWN = 11;

export function TaxAuditWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const [thisYear] = useState(() => new Date().getUTCFullYear());
  const year = form.watch("year") ?? thisYear - 1;
  const years = [...Array.from({ length: YEARS_SHOWN }).keys()].map(
    (ago) => thisYear - ago,
  );

  const openJournalExport = (): void => {
    void import("@/chart-of-accounts/reports/journal-export/definition").then(
      (module) =>
        navigation.push(module.default.GET, {
          data: {
            companyId,
            ...(data && {
              dateFrom: new Date(data.fromOut),
              dateTo: new Date(data.toOut),
            }),
          },
        }),
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("back")}
            </Button>
          ) : undefined
        }
      />
      {interactive && (
        <Div className="flex flex-wrap items-end gap-3">
          {!toolCompanyId && (
            <Div className="flex min-w-44 flex-col gap-1.5">
              <Span className="text-sm font-medium">{t("company")}</Span>
              <DocumentScopePicker
                kind="company"
                required
                value={companyId}
                appliedLabel={data?.companyName}
                onSelect={(id) =>
                  form.setValue("companyId", id, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              />
            </Div>
          )}
          <Div className="flex min-w-44 flex-col gap-1.5">
            <Span className="text-sm font-medium">{t("year")}</Span>
            <Select
              value={String(year)}
              onValueChange={(value) =>
                form.setValue("year", Number(value), { shouldDirty: true })
              }
            >
              <SelectTrigger aria-label={t("year")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(years.includes(year) ? years : [year, ...years]).map(
                  (value) => (
                    <SelectItem key={value} value={String(value)}>
                      {value}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </Div>
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data &&
        (data.supported ? (
          <Audit
            // Files and messages belong to one company and year.
            key={`${companyId}:${data.fromOut}`}
            companyId={companyId}
            year={year}
            data={data}
            interactive={interactive}
          />
        ) : (
          <EmptyBlock
            size="compact"
            className="rounded-md border border-dashed"
            title={t("unsupported")}
            action={
              interactive
                ? {
                    label: t("openJournalExport"),
                    onClick: openJournalExport,
                    variant: "outline",
                  }
                : undefined
            }
          />
        ))}
    </WidgetShell>
  );
}

function Audit({
  companyId,
  year,
  data,
  interactive,
}: {
  companyId: string;
  year: number;
  data: TaxAuditResponseOutput;
  interactive: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const notes = data.checks.filter(({ fix, count }) => !fix && count > 0);
  const rows = (checks: readonly AuditCheck[]): JSX.Element => (
    <Div className="divide-y rounded-md border">
      {checks.map((item) => (
        <Check
          key={item.kind}
          item={item}
          companyId={companyId}
          data={data}
          interactive={interactive}
        />
      ))}
    </Div>
  );
  return (
    <>
      <P className="text-sm text-muted-foreground">
        {`${formatDocDate(data.fromOut, locale)} – ${formatDocDate(data.toOut, locale)}`}
      </P>
      <SectionGroup title={t("checksTitle")}>
        <Div className="flex flex-col gap-3">
          <P className="text-sm text-muted-foreground">{t("checksHint")}</P>
          {rows(data.checks.filter(({ fix }) => fix))}
        </Div>
      </SectionGroup>
      {notes.length > 0 && (
        <SectionGroup title={t("notesTitle")}>{rows(notes)}</SectionGroup>
      )}
      {(["data", "documentation"] as const).map((part) => (
        <AuditFile
          key={part}
          part={part}
          companyId={companyId}
          year={year}
          interactive={interactive}
        />
      ))}
    </>
  );
}

function Check({
  item: { kind, count, values },
  companyId,
  data,
  interactive,
}: {
  item: AuditCheck;
  companyId: string;
  data: TaxAuditResponseOutput;
  interactive: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const open: Partial<Record<AuditCheck["kind"], () => void>> = {
    drafts: () =>
      void import("@/chart-of-accounts/journal/list/definition").then(
        (module) =>
          navigation.push(module.default.GET, {
            data: {
              companyId,
              dateFrom: data.fromOut,
              dateTo: data.toOut,
              status: JournalEntryStatus.DRAFT,
            },
          }),
      ),
    billsWithoutOriginal: () =>
      void import("@/payment/bill/list/definition").then((module) =>
        navigation.push(module.default.GET, { data: { companyId } }),
      ),
    openPeriods: () =>
      void import("@/chart-of-accounts/period/list/definition").then((module) =>
        navigation.push(module.default.GET, { data: { companyId } }),
      ),
  };
  const show = open[kind];
  return (
    <Div className="flex items-center justify-between gap-3 px-3 py-2">
      <Div className="flex min-w-0 flex-col gap-0.5">
        <P className={count > 0 ? "text-sm font-medium" : "text-sm"}>
          {`${t(kind)}: ${count}`}
        </P>
        {count > 0 && (
          <P className="text-sm text-muted-foreground">{t(`${kind}Hint`)}</P>
        )}
        {values.length > 0 && (
          <P className="break-words text-sm text-muted-foreground">
            {`${values.join(", ")}${count > values.length ? " …" : ""}`}
          </P>
        )}
      </Div>
      {interactive && show && count > 0 && (
        <Button type="button" variant="outline" size="sm" onClick={show}>
          {t("show")}
        </Button>
      )}
    </Div>
  );
}

function AuditFile({
  part,
  companyId,
  year,
  interactive,
}: {
  part: (typeof auditParts)[number];
  companyId: string;
  year: number;
  interactive: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const create = useApiMutation(exportDefinition.POST, logger, user);
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();
  const prepare = async (): Promise<void> => {
    setMessage(undefined);
    const result = await create.mutateAsync({
      requestData: { companyId, year, part },
    });
    if (result.success) {
      const { filename, contents, mimeType } = result.data;
      saveFile(filename, contents, mimeType);
    }
    setMessage(
      result.success
        ? { text: t("ready"), failed: false }
        : { text: result.message, failed: true },
    );
  };
  return (
    <SectionGroup title={t(`${part}Title`)}>
      <Div className="flex flex-col gap-3">
        <P className="text-sm text-muted-foreground">{t(`${part}Hint`)}</P>
        {interactive && (
          <Div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant={part === "data" ? "default" : "outline"}
              disabled={create.isPending}
              onClick={() => void prepare()}
            >
              <Download className="h-4 w-4" />
              {t(create.isPending ? "preparing" : `${part}Button`)}
            </Button>
            <P
              aria-live="polite"
              className={
                message?.failed
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground empty:hidden"
              }
            >
              {message?.text}
            </P>
          </Div>
        )}
      </Div>
    </SectionGroup>
  );
}
