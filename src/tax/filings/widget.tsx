"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { UserRole } from "next-vibe/identity/roles/enum";
import { isCliPlatform } from "next-vibe/platforms/platforms";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "next-vibe/ui/components/accordion";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ExternalLink } from "next-vibe/ui/components/link";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId, useState } from "react";
import { z } from "zod";

import { ReportCompanyPicker } from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { accountingCalendarDay } from "@/chart-of-accounts/shared/calendar-date";

import definition, { type FilingEntry } from "./definition";
import { FilingDownloadButton } from "./download-button";
import {
  FilingAction,
  type FilingActionDB,
  FilingKind,
  FilingMode,
  FilingRelation,
  type FilingRelationDB,
  FilingStatus,
} from "./enum";
import { taxPeriodName, TaxPeriodSelect, TextChoice } from "./period-select";

const filingSelection = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  name: z.string(),
  artifactSha256: z.string().regex(/^[0-9a-f]{64}$/u),
});

export function FilingsWidget(): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const [companyId, period, page] = form.watch(["companyId", "period", "page"]);
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const response = useWidgetResponse();
  const pickFiling = usePickerCallback<z.infer<typeof filingSelection>>();
  const read = useWidgetEndpointMutations()?.read;
  const result = useWidgetValue<typeof definition.GET>();
  const data =
    result &&
    (!interactive ||
      (result.selectedCompanyId === companyId &&
        result.selectedPeriod === (period ?? null) &&
        result.pageApplied === (page ?? 1)))
      ? result
      : undefined;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        backButton={<FilingBackButton />}
        actions={
          interactive &&
          !pickFiling &&
          data?.canOperate && (
            <Div className="flex flex-row flex-wrap gap-2">
              <Button
                type="button"
                onClick={() =>
                  navigation.push(definition.POST, {
                    data: {
                      companyId: data.selectedCompanyId,
                      period: period || undefined,
                      kind:
                        data.supportsControl && period
                          ? FilingKind.CONTROL
                          : FilingKind.VAT,
                    },
                    popNavigationOnSuccess: 1,
                  })
                }
              >
                {t("draft.title")}
              </Button>
            </Div>
          )
        }
      />
      {interactive && (
        <Div className="flex flex-row flex-wrap items-end gap-3 rounded-lg border p-3">
          <ReportCompanyPicker
            label={t("fields.company")}
            selectedId={companyId}
            reportId={data?.selectedCompanyId}
            onChange={(value) => {
              form.setValue("companyId", value, { shouldDirty: true });
              form.setValue("period", undefined, { shouldDirty: true });
              form.setValue("page", 1, { shouldDirty: true });
            }}
          />
          <TaxPeriodSelect
            label={t("fields.period")}
            emptyLabel={t("list.clearPeriod")}
            locale={locale}
            value={period}
            onChange={(next) => {
              form.setValue("period", next, { shouldDirty: true });
              form.setValue("page", 1, { shouldDirty: true });
            }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {interactive && !companyId && (
        <EmptyBlock title={t("list.chooseCompany")} />
      )}
      {read?.isFetching && !data && response?.success !== false && (
        <LoadingBlock message={t("list.loading")} />
      )}
      {data && (
        <>
          {data.filings.length === 0 ? (
            <EmptyBlock title={t("list.empty")} />
          ) : pickFiling ? (
            <Div className="flex flex-col gap-2">
              {data.filings.map((filing) => {
                const dates = filing.period
                  ? taxPeriodName(filing.period, locale)
                  : `${formatDocDate(filing.periodFrom, locale)} – ${formatDocDate(filing.periodTo, locale)}`;
                const name = `${t(filing.kind)} · ${filing.formCode} · ${dates}`;
                return (
                  <ListItem
                    key={filing.id}
                    title={name}
                    subtitle={t(filing.status)}
                    onClick={() =>
                      pickFiling({
                        id: filing.id,
                        companyId: filing.companyId,
                        artifactSha256: filing.artifactSha256,
                        name,
                      })
                    }
                  />
                );
              })}
            </Div>
          ) : (
            <Accordion type="multiple" className="flex flex-col gap-3">
              {data.filings.map((filing) => (
                <FilingRow
                  key={filing.id}
                  filing={filing}
                  canOperate={data.canOperate}
                />
              ))}
            </Accordion>
          )}
          {interactive &&
            (data.pageApplied > 1 || data.total > data.pageSize) && (
              <Div className="flex flex-row items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={data.pageApplied <= 1}
                  onClick={() =>
                    form.setValue("page", data.pageApplied - 1, {
                      shouldDirty: true,
                    })
                  }
                >
                  {t("list.previous")}
                </Button>
                <Span>{t("list.page", { page: data.pageApplied })}</Span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={data.pageApplied * data.pageSize >= data.total}
                  onClick={() =>
                    form.setValue("page", data.pageApplied + 1, {
                      shouldDirty: true,
                    })
                  }
                >
                  {t("list.next")}
                </Button>
              </Div>
            )}
        </>
      )}
    </WidgetShell>
  );
}

function FilingBackButton(): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  return navigation.canGoBack ? (
    <Button type="button" variant="ghost" onClick={() => navigation.pop()}>
      {t("back")}
    </Button>
  ) : null;
}

function FilingRow({
  filing,
  canOperate,
}: {
  filing: FilingEntry;
  canOperate: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const locale = useWidgetLocale();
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
  const linkedDates = `${formatDocDate(filing.periodFrom, locale)} – ${formatDocDate(filing.periodTo, locale)}`;
  const openAction = (action: (typeof FilingActionDB)[number]): void =>
    navigation.push(definition.PATCH, {
      data: {
        companyId: filing.companyId,
        filingId: filing.id,
        action,
        artifactSha256: filing.artifactSha256,
      },
      popNavigationOnSuccess: action === FilingAction.CONFIRM ? 1 : undefined,
    });
  const openFollowUp = (relation: (typeof FilingRelationDB)[number]): void =>
    navigation.push(definition.POST, {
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
      popNavigationOnSuccess: 1,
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
      void import("../vat-return/definition").then(({ default: report }) =>
        navigation.push(report.GET, {
          data: { companyId: filing.companyId, period },
        }),
      );
    }
  };
  return (
    <AccordionItem value={filing.id} className="rounded-lg border bg-card px-4">
      <AccordionTrigger className="py-3 text-left">
        {isCliPlatform(platform) ? (
          `${t(filing.kind)} · ${filing.formCode} · ${linkedDates} · ${t(filing.status)}`
        ) : (
          <Div className="flex flex-1 flex-row flex-wrap items-center justify-between gap-2 pr-3">
            <Div>
              <H2 className="border-0 pb-0 text-base font-semibold">
                {`${t(filing.kind)} ${filing.formCode}${filing.formVariant ? ` (${filing.formVariant})` : ""}`}
              </H2>
              <Div className="flex flex-row flex-wrap gap-x-2 gap-y-1">
                <Span className="text-sm text-muted-foreground">
                  {linkedDates}
                </Span>
                <Span className="text-sm text-muted-foreground">
                  {filing.country}
                </Span>
              </Div>
            </Div>
            <Div className="flex flex-row flex-wrap gap-2">
              <Badge variant="outline">{t(filing.mode)}</Badge>
              <Badge
                variant={
                  filing.status === FilingStatus.CONFIRMED
                    ? "default"
                    : "secondary"
                }
              >
                {t(filing.status)}
              </Badge>
            </Div>
          </Div>
        )}
      </AccordionTrigger>
      <AccordionContent className="space-y-3 pb-4">
        <Div className="grid gap-3 text-sm @md:grid-cols-2">
          <Fact label={t("fields.filing")} value={filing.id} />
          <Fact label={t("fields.source")} value={t(filing.source)} />
          <Fact label={t("fields.artifact")} value={filing.artifactName} />
          <Fact label={t("fields.sha256")} value={filing.artifactSha256} />
          {filing.formValidFrom && (
            <Fact
              label={t("fields.formFrom")}
              value={formatDocDate(filing.formValidFrom, locale)}
            />
          )}
          {filing.formValidTo && (
            <Fact
              label={t("fields.formTo")}
              value={formatDocDate(filing.formValidTo, locale)}
            />
          )}
          <Fact
            label={t("fields.created")}
            value={`${time.format(new Date(filing.createdAt))} · ${filing.createdBy} · ${filing.createdPlatform}`}
          />
          {filing.downloadedAt && (
            <Fact
              label={t("fields.downloaded")}
              value={`${time.format(new Date(filing.downloadedAt))} · ${filing.downloadedBy} · ${filing.downloadedPlatform}`}
            />
          )}
          {filing.resolvedAt && (
            <Fact
              label={t("fields.resolved")}
              value={`${time.format(new Date(filing.resolvedAt))} · ${filing.resolvedBy} · ${filing.resolvedPlatform}`}
            />
          )}
          {filing.relation && filing.previousId && (
            <Fact label={t(filing.relation)} value={filing.previousId} />
          )}
          {filing.successorId && (
            <Fact label={t("fields.successor")} value={filing.successorId} />
          )}
          {filing.sandboxReference && (
            <Fact
              label={t("fields.simulation")}
              value={filing.sandboxReference}
            />
          )}
          {filing.receiptReference && (
            <Fact
              label={t("fields.reference")}
              value={filing.receiptReference}
            />
          )}
          {filing.receiptIssuer && (
            <Fact label={t("fields.issuer")} value={filing.receiptIssuer} />
          )}
          {filing.submittedOn && (
            <Fact
              label={t("fields.submitted")}
              value={formatDocDate(filing.submittedOn, locale)}
            />
          )}
          {filing.acknowledgedOn && (
            <Fact
              label={t("fields.acknowledged")}
              value={formatDocDate(filing.acknowledgedOn, locale)}
            />
          )}
        </Div>
        {filing.status === FilingStatus.SIMULATED && (
          <P>{t("actions.simulationHelp")}</P>
        )}
        {filing.status === FilingStatus.CONFIRMED && (
          <P>{t("actions.confirmedHelp")}</P>
        )}
        {interactive && (
          <Div className="flex flex-row flex-wrap items-center gap-2">
            {canOpenReport && (
              <Button type="button" variant="outline" onClick={openReport}>
                {t("actions.report")}
              </Button>
            )}
            {filing.mode === FilingMode.MANUAL &&
              filing.portalUrl &&
              filing.portalName && (
                <ExternalLink
                  href={filing.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border px-3 py-2 text-sm"
                >
                  {filing.portalName}
                </ExternalLink>
              )}
            {filing.portalGuide && (
              <ExternalLink
                href={filing.portalGuide}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border px-3 py-2 text-sm"
              >
                {t("actions.guide")}
              </ExternalLink>
            )}
            {filing.formUrl && (
              <ExternalLink
                href={filing.formUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border px-3 py-2 text-sm"
              >
                {t("actions.form")}
              </ExternalLink>
            )}
            {canOperate &&
              filing.mode === FilingMode.MANUAL &&
              (!filing.successorId || filing.status !== FilingStatus.DRAFT) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openAction(FilingAction.EXPORT)}
                >
                  {t("actions.export")}
                </Button>
              )}
            {canOperate &&
              !filing.successorId &&
              filing.mode === FilingMode.SANDBOX &&
              filing.status === FilingStatus.DRAFT && (
                <Button
                  type="button"
                  onClick={() => openAction(FilingAction.SIMULATE)}
                >
                  {t("actions.simulate")}
                </Button>
              )}
            {canOperate &&
              !filing.successorId &&
              filing.status === FilingStatus.DOWNLOADED && (
                <Button
                  type="button"
                  onClick={() => openAction(FilingAction.CONFIRM)}
                >
                  {t("actions.confirm")}
                </Button>
              )}
            {canOperate && filing.receiptName && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void import("./original/definition").then(
                    ({ default: original }) =>
                      navigation.push(original.GET, {
                        data: {
                          companyId: filing.companyId,
                          filingId: filing.id,
                        },
                      }),
                  );
                }}
              >
                {t("original.title")}
              </Button>
            )}
            {canOperate && !filing.successorId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => openFollowUp(FilingRelation.REPLACEMENT)}
              >
                {t("actions.replace")}
              </Button>
            )}
            {canOperate &&
              !filing.successorId &&
              filing.status === FilingStatus.CONFIRMED && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openFollowUp(FilingRelation.CORRECTION)}
                >
                  {t("actions.correct")}
                </Button>
              )}
          </Div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

function Fact({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <Div className="min-w-0">
      <P className="text-muted-foreground">{label}</P>
      <P className="break-all">{value}</P>
    </Div>
  );
}

export function FilingDraftWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const [kind, previousId, mode, period, companyId] = form.watch([
    "kind",
    "previousId",
    "mode",
    "period",
    "companyId",
  ]);
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const previousInputId = useId();
  const earlier =
    useApiQuery({
      endpoint: definition.GET,
      requestData: { companyId, period: period || undefined, page: 1 },
      options: { enabled: interactive && Boolean(companyId) },
      logger,
      user,
    }).data?.filings ?? [];
  const result = useWidgetValue<typeof definition.POST>();
  const statements = kind === FilingKind.STATEMENTS;
  return result ? (
    <WidgetShell layout="page">
      <WidgetHeader
        title={t("draft.saved")}
        backButton={<FilingBackButton />}
      />
      <P>{t(result.state)}</P>
      <Fact label={t("fields.filing")} value={result.filingId} />
      <Button
        type="button"
        className="self-start"
        onClick={() =>
          navigation.push(definition.GET, {
            data: { companyId, period: period || undefined, page: 1 },
          })
        }
      >
        {t("list.title")}
      </Button>
    </WidgetShell>
  ) : (
    <AdminForm
      title={t("draft.title")}
      description={t("draft.description")}
      backButton={<FilingBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "draft.save" }}
        />
      }
    >
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <SelectFieldWidget fieldName="kind" field={field.children.kind} />
        <SelectFieldWidget fieldName="mode" field={field.children.mode} />
        {statements ? (
          <>
            <TextFieldWidget
              fieldName="periodFrom"
              field={field.children.periodFrom}
            />
            <TextFieldWidget
              fieldName="periodTo"
              field={field.children.periodTo}
            />
          </>
        ) : (
          <TaxPeriodSelect
            label={t("fields.period")}
            emptyLabel={t("draft.choosePeriod")}
            locale={locale}
            value={period}
            onChange={(next) => {
              form.setValue("period", next, {
                shouldDirty: true,
                shouldValidate: form.formState.isSubmitted,
              });
              if (next !== period && previousId) {
                form.setValue("previousId", undefined, { shouldDirty: true });
                form.setValue("relation", undefined, { shouldDirty: true });
              }
            }}
          />
        )}
        <TextChoice
          id={previousInputId}
          label={t("fields.previous")}
          emptyLabel={t("draft.firstFiling")}
          value={previousId ?? undefined}
          options={earlier
            .filter((filing) => filing.kind === kind && filing.mode === mode)
            .map((filing) => ({
              value: filing.id,
              label: `${t(filing.kind)} ${filing.period ? taxPeriodName(filing.period, locale) : `${formatDocDate(filing.periodFrom, locale)} - ${formatDocDate(filing.periodTo, locale)}`}, ${formatDocDate(filing.createdAt, locale)}`,
            }))}
          onChange={(next) => {
            form.setValue("previousId", next, { shouldDirty: true });
            if (!next) {
              form.setValue("relation", undefined, { shouldDirty: true });
            }
          }}
        />
        {previousId && (
          <SelectFieldWidget
            fieldName="relation"
            field={field.children.relation}
          />
        )}
        {kind !== FilingKind.CONTROL && (
          <TextFieldWidget
            fieldName="formCode"
            field={field.children.formCode}
          />
        )}
        <FileFieldWidget fieldName="artifact" field={field.children.artifact} />
      </Div>
      <P>
        {t(
          kind === FilingKind.CONTROL
            ? "draft.controlHelp"
            : "draft.attachmentHelp",
        )}
      </P>
      {mode === FilingMode.SANDBOX && <P>{t("actions.simulationHelp")}</P>}
    </AdminForm>
  );
}

export function FilingActionWidget({
  field,
}: {
  field: typeof definition.PATCH.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const [action, companyId, filingId, artifactSha256] = form.watch([
    "action",
    "companyId",
    "filingId",
    "artifactSha256",
  ]);
  const [selected, setSelected] = useState<z.infer<typeof filingSelection>>();
  const selectedName =
    selected?.id === filingId && selected?.companyId === companyId
      ? selected?.name
      : undefined;
  const pickFiling = (): void => {
    navigation.push(definition.GET, {
      data: { companyId, page: 1 },
      renderInModal: true,
      pickerCallback: (value) => {
        const parsed = filingSelection.safeParse(value);
        if (parsed.success) {
          setSelected(parsed.data);
          form.setValue("companyId", parsed.data.companyId, {
            shouldDirty: true,
          });
          form.setValue("filingId", parsed.data.id, {
            shouldDirty: true,
            shouldValidate: true,
          });
          form.setValue("artifactSha256", parsed.data.artifactSha256, {
            shouldDirty: true,
          });
        }
      },
    });
  };
  const result = useWidgetValue<typeof definition.PATCH>();
  return result ? (
    <WidgetShell layout="page">
      <WidgetHeader title={t(result.state)} backButton={<FilingBackButton />} />
      {result.original && (
        <>
          <FilingDownloadButton
            original={result.original}
            label={t("actions.saveOriginal")}
          />
          <Fact label={t("fields.sha256")} value={result.original.sha256} />
          <P>{t("actions.exportHelp")}</P>
        </>
      )}
      {result.sandboxReference && (
        <>
          <P>{t("actions.simulationHelp")}</P>
          <Fact
            label={t("fields.simulation")}
            value={result.sandboxReference}
          />
        </>
      )}
      {result.state === FilingStatus.CONFIRMED && !result.original && (
        <P>{t("actions.confirmedHelp")}</P>
      )}
      <Button
        type="button"
        variant="outline"
        className="self-start"
        onClick={() =>
          navigation.push(definition.GET, { data: { companyId, page: 1 } })
        }
      >
        {t("list.title")}
      </Button>
    </WidgetShell>
  ) : (
    <AdminForm
      title={action ? t(action) : t("actions.title")}
      description={t("actions.description")}
      backButton={<FilingBackButton />}
      primaryAction={
        filingId && action ? (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: action }}
          />
        ) : null
      }
    >
      <Div className="grid min-w-0 items-start gap-3 @lg:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        {selectedName && <P>{selectedName}</P>}
        <Button type="button" variant="outline" onClick={pickFiling}>
          {t("actions.chooseFiling")}
        </Button>
        <SelectFieldWidget fieldName="action" field={field.children.action} />
        {artifactSha256 && !selectedName && (
          <Fact label={t("fields.sha256")} value={artifactSha256} />
        )}
        {action === FilingAction.CONFIRM && (
          <>
            <TextFieldWidget
              fieldName="receiptIssuer"
              field={field.children.receiptIssuer}
            />
            <TextFieldWidget
              fieldName="receiptReference"
              field={field.children.receiptReference}
            />
            <TextFieldWidget
              fieldName="submittedOn"
              field={field.children.submittedOn}
            />
            <TextFieldWidget
              fieldName="acknowledgedOn"
              field={field.children.acknowledgedOn}
            />
            <FileFieldWidget
              fieldName="receipt"
              field={field.children.receipt}
            />
            <BooleanFieldWidget
              fieldName="positiveReceipt"
              field={field.children.positiveReceipt}
            />
          </>
        )}
      </Div>
      {action === FilingAction.CONFIRM && <P>{t("actions.receiptHelp")}</P>}
      {action === FilingAction.EXPORT && <P>{t("actions.exportHelp")}</P>}
      {action === FilingAction.SIMULATE && <P>{t("actions.simulationHelp")}</P>}
    </AdminForm>
  );
}
