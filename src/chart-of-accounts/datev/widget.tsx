"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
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
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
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
import { type JSX, type ReactNode, useId, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { reportDay, reportPeriodRange } from "@/finance/report-period";
import { ReportRangeControl } from "@/finance/report-period-control";

import { JournalEntryStatus } from "../enum";
import { formatAccountingDateInput } from "../shared/calendar-date";
import type definition from "./definition";
import type { DatevResponseOutput } from "./definition";
import exportDefinition from "./export/definition";
import { saveFile } from "./export/widget";
import type { DatevFinding } from "./model";
import settingsDefinition from "./settings/definition";

const ACCOUNT_LENGTHS = ["4", "5", "6", "7", "8"] as const;
const onlyDigits = (value: string): string => value.replaceAll(/\D/gu, "");
const numberText = (value: number | null): string =>
  value === null ? "" : String(value);

export function DatevHandoverWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const read = useWidgetEndpointMutations()?.read;
  const companyId = form.watch("companyId");
  const range = reportPeriodRange("lastMonth");
  const from =
    formatAccountingDateInput(form.watch("dateFrom")) ?? reportDay(range.from);
  const to =
    formatAccountingDateInput(form.watch("dateTo")) ?? reportDay(range.to);

  const openJournalExport = (): void => {
    void import("../reports/journal-export/definition").then((module) =>
      navigation.push(module.default.GET, {
        data: { companyId, dateFrom: new Date(from), dateTo: new Date(to) },
      }),
    );
  };

  const openImport = (): void => {
    void import("./import/definition").then((module) =>
      navigation.push(module.default.POST, { data: { companyId } }),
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
          <ReportRangeControl
            from={from}
            to={to}
            fromLabel={t("from")}
            toLabel={t("to")}
            defaultPreset="lastMonth"
            onChange={({ from: start, to: end }) => {
              form.setValue("dateFrom", start, { shouldDirty: true });
              form.setValue("dateTo", end, { shouldDirty: true });
            }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data &&
        (data.supported ? (
          <Handover
            // Another company starts with its own numbers and accounts.
            key={`${companyId}:${data.fromOut}:${data.toOut}`}
            companyId={companyId}
            data={data}
            interactive={interactive}
            onChanged={() => void read?.refetch()}
            onImport={openImport}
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

/** A titled block whose parts keep a distance. */
function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <SectionGroup title={title}>
      <Div className="flex flex-col gap-3">{children}</Div>
    </SectionGroup>
  );
}

function Handover({
  companyId,
  data,
  interactive,
  onChanged,
  onImport,
}: {
  companyId: string;
  data: DatevResponseOutput;
  interactive: boolean;
  onChanged: () => void;
  onImport: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const create = useApiMutation(exportDefinition.POST, logger, user);
  const [file, setFile] = useState<{ filename: string; contents: string }>();
  const [error, setError] = useState<string>();
  const blocked = data.findings.some(({ blocking }) => blocking);
  // An empty or too long period is changed, not completed.
  const incomplete = data.findings.some(
    ({ kind, blocking }) =>
      blocking && kind !== "missingEntries" && kind !== "missingTooMany",
  );

  const prepare = async (): Promise<void> => {
    setError(undefined);
    const result = await create.mutateAsync({
      requestData: {
        companyId,
        dateFrom: new Date(data.fromOut),
        dateTo: new Date(data.toOut),
      },
    });
    if (!result.success) {
      setError(result.message);
      return;
    }
    setFile(result.data);
    saveFile(result.data.filename, result.data.contents);
    onChanged();
  };

  return (
    <>
      <Section title={t("missingTitle")}>
        {data.findings.length === 0 ? (
          <P className="text-sm text-muted-foreground">{t("complete")}</P>
        ) : (
          <Div className="divide-y rounded-md border">
            {data.findings.map((finding) => (
              <Finding
                key={finding.kind}
                finding={finding}
                companyId={companyId}
                from={data.fromOut}
                to={data.toOut}
                interactive={interactive}
              />
            ))}
          </Div>
        )}
      </Section>
      {interactive && (
        <Numbers companyId={companyId} data={data} onSaved={onChanged} />
      )}
      {data.accounts.length > 0 && (
        <Accounts
          companyId={companyId}
          accounts={data.accounts}
          interactive={interactive}
          onSaved={onChanged}
        />
      )}
      <Section title={t("contentsTitle")}>
        <DetailGrid columns={3}>
          <DetailField label={t("bookings")} value={data.bookingCount} />
          <DetailField label={t("partners")} value={data.partnerCount} />
          <DetailField label={t("documents")} value={data.documentCount} />
        </DetailGrid>
        <P className="text-sm text-muted-foreground">{t("contentsHint")}</P>
        {interactive && (
          <Div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={blocked || create.isPending}
              onClick={() => void prepare()}
            >
              <Download className="h-4 w-4" />
              {t(create.isPending ? "preparing" : "prepare")}
            </Button>
            {file && (
              <Button
                type="button"
                variant="outline"
                onClick={() => saveFile(file.filename, file.contents)}
              >
                {t("download")}
              </Button>
            )}
            <P
              aria-live="polite"
              className={
                error
                  ? "text-sm text-destructive"
                  : "text-sm text-muted-foreground empty:hidden"
              }
            >
              {error ?? (file ? t("ready") : incomplete ? t("blocked") : null)}
            </P>
          </Div>
        )}
      </Section>
      {data.handovers.length > 0 && (
        <Section title={t("historyTitle")}>
          <Div className="divide-y rounded-md border">
            {data.handovers.map((handover) => (
              <Div
                key={handover.id}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm"
              >
                <Span>
                  {`${formatDocDate(handover.dateFrom, locale)} – ${formatDocDate(handover.dateTo, locale)}`}
                </Span>
                <Span className="text-muted-foreground">
                  {`${t("bookings")}: ${handover.bookingCount} · ${t("documents")}: ${handover.documentCount} · ${formatDocDate(handover.createdAt, locale)}`}
                </Span>
              </Div>
            ))}
          </Div>
        </Section>
      )}
      {interactive && (
        <Section title={t("importSection")}>
          <P className="text-sm text-muted-foreground">
            {t("importSectionHint")}
          </P>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="self-start"
            onClick={onImport}
          >
            {t("importTitle")}
          </Button>
        </Section>
      )}
    </>
  );
}

function Finding({
  finding,
  companyId,
  from,
  to,
  interactive,
}: {
  finding: DatevFinding;
  companyId: string;
  from: string;
  to: string;
  interactive: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const { kind, count, blocking } = finding;
  const period = { dateFrom: from, dateTo: to };
  const open: Partial<Record<DatevFinding["kind"], () => void>> = {
    draftEntries: () =>
      void import("../journal/list/definition").then((module) =>
        navigation.push(module.default.GET, {
          data: { companyId, ...period, status: JournalEntryStatus.DRAFT },
        }),
      ),
    missingEuro: () =>
      void import("../journal/list/definition").then((module) =>
        navigation.push(module.default.GET, {
          data: { companyId, ...period },
        }),
      ),
    openBills: () =>
      void import("@/payment/bill/list/definition").then((module) =>
        navigation.push(module.default.GET, { data: { companyId } }),
      ),
    billsWithoutFile: () =>
      void import("@/payment/bill/list/definition").then((module) =>
        navigation.push(module.default.GET, { data: { companyId } }),
      ),
    draftInvoices: () =>
      void import("@/payment/invoice/list/definition").then((module) =>
        navigation.push(module.default.GET, { data: { companyId } }),
      ),
  };
  const show = open[kind];
  return (
    <Div className="flex items-center justify-between gap-3 px-3 py-2">
      <P className={blocking ? "text-sm font-medium" : "text-sm"}>
        {t(kind, {
          count,
          amount: formatMoney(count / 100, "EUR", locale),
        })}
      </P>
      {interactive && show && (
        <Button type="button" variant="outline" size="sm" onClick={show}>
          {t("show")}
        </Button>
      )}
    </Div>
  );
}

function Numbers({
  companyId,
  data,
  onSaved,
}: {
  companyId: string;
  data: DatevResponseOutput;
  onSaved: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const id = useId();
  const save = useApiMutation(settingsDefinition.POST, logger, user);
  const [consultant, setConsultant] = useState(
    numberText(data.settings.consultantNumber),
  );
  const [client, setClient] = useState(numberText(data.settings.clientNumber));
  const [length, setLength] = useState(String(data.settings.accountLength));
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();
  const submit = async (): Promise<void> => {
    const result = await save.mutateAsync({
      requestData: {
        companyId,
        consultantNumber: Number(consultant),
        clientNumber: Number(client),
        accountLength: Number(length),
      },
    });
    setMessage(
      result.success
        ? { text: t("saved"), failed: false }
        : { text: result.message, failed: true },
    );
    if (result.success) {
      onSaved();
    }
  };
  return (
    <Section title={t("numbersTitle")}>
      <P className="text-sm text-muted-foreground">{t("numbersHint")}</P>
      <Div className="flex flex-wrap items-end gap-3">
        <Div className="flex min-w-56 flex-1 flex-col gap-1.5">
          <Label htmlFor={`${id}-consultant`}>{t("consultantNumber")}</Label>
          <Input
            id={`${id}-consultant`}
            keyboardType="numeric"
            maxLength={7}
            placeholder="1001–9999999"
            value={consultant}
            onChangeText={(value) => setConsultant(onlyDigits(value))}
          />
        </Div>
        <Div className="flex min-w-56 flex-1 flex-col gap-1.5">
          <Label htmlFor={`${id}-client`}>{t("clientNumber")}</Label>
          <Input
            id={`${id}-client`}
            keyboardType="numeric"
            maxLength={5}
            placeholder="1–99999"
            value={client}
            onChangeText={(value) => setClient(onlyDigits(value))}
          />
        </Div>
        <Div className="flex min-w-40 flex-col gap-1.5">
          <Label>{t("accountLength")}</Label>
          <Select value={length} onValueChange={setLength}>
            <SelectTrigger aria-label={t("accountLength")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACCOUNT_LENGTHS.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!consultant || !client || save.isPending}
          onClick={() => void submit()}
        >
          {t("save")}
        </Button>
      </Div>
      <P className="text-xs text-muted-foreground">{t("accountLengthHint")}</P>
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
    </Section>
  );
}

function Accounts({
  companyId,
  accounts,
  interactive,
  onSaved,
}: {
  companyId: string;
  accounts: DatevResponseOutput["accounts"];
  interactive: boolean;
  onSaved: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const save = useApiMutation(settingsDefinition.POST, logger, user);
  const [changed, setChanged] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const submit = async (): Promise<void> => {
    const result = await save.mutateAsync({
      requestData: {
        companyId,
        accounts: Object.entries(changed)
          .filter(([, datevAccount]) => datevAccount !== "")
          .map(([accountId, datevAccount]) => ({ accountId, datevAccount })),
      },
    });
    setError(result.success ? undefined : result.message);
    if (result.success) {
      setChanged({});
      onSaved();
    }
  };
  return (
    <Section title={t("accountsTitle")}>
      <P className="text-sm text-muted-foreground">{t("accountsHint")}</P>
      <Div className="divide-y rounded-md border">
        {accounts.map(({ id, code, name, datevAccount }) => (
          <Div
            key={id}
            className="flex items-center justify-between gap-3 px-3 py-2"
          >
            <Span className="min-w-0 text-sm">{`${code} ${name}`}</Span>
            {interactive ? (
              <Input
                aria-label={`${t("datevAccount")}: ${code} ${name}`}
                className="w-28 shrink-0"
                keyboardType="numeric"
                maxLength={4}
                placeholder={t("datevAccount")}
                value={changed[id] ?? datevAccount ?? ""}
                onChangeText={(value) =>
                  setChanged((before) => ({
                    ...before,
                    [id]: onlyDigits(value),
                  }))
                }
              />
            ) : (
              <Span className="text-sm text-muted-foreground">
                {datevAccount ?? "–"}
              </Span>
            )}
          </Div>
        ))}
      </Div>
      {interactive && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="self-start"
          disabled={Object.keys(changed).length === 0 || save.isPending}
          onClick={() => void submit()}
        >
          {t("save")}
        </Button>
      )}
      {error && <P className="text-sm text-destructive">{error}</P>}
    </Section>
  );
}
