"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { JournalEntryStatus } from "../enum";
import { scopedTranslation as createPeriodCopy } from "../period/create/i18n";
import { formatJournalUnits } from "../shared/journal-validation";
import definition, {
  type YearEndPreviewResponse,
  yearSchema,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  amountUnits,
  evidenceLabels,
  isPendingReviewProfile,
  type YearEndReceipt,
} from "./model";

function Receipt({ receipt }: { receipt: YearEndReceipt }): JSX.Element {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <SectionGroup title={t("receipt")}>
      <DetailGrid>
        <DetailField label={t("postedAt")} value={receipt.postedAt} />
        {receipt.postings.map((posting) => (
          <DetailField
            key={posting.entryId}
            label={t(`stage.${posting.stage}`)}
            value={
              interactive && !responseOnly ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    void import("../journal/[entryId]/get/definition").then(
                      ({ default: journal }) => {
                        if (
                          permissionsRegistry.validateEndpointAccess(
                            journal.GET,
                            user,
                            platform,
                          ).allowed
                        ) {
                          navigation.push(journal.GET, {
                            urlPathParams: { entryId: posting.entryId },
                          });
                        }
                        return undefined;
                      },
                    );
                  }}
                >
                  {posting.entryNumber}
                </Button>
              ) : (
                posting.entryNumber
              )
            }
          />
        ))}
      </DetailGrid>
      <SectionGroup title={t("evidenceTitle")} collapsible>
        <DetailGrid>
          {evidenceLabels.map((label) => (
            <DetailField
              key={label}
              label={t(`evidence.${label}`)}
              value={receipt.evidence[label]}
            />
          ))}
          <DetailField
            label={t("assessedTax")}
            value={receipt.evidence.assessedTax}
          />
        </DetailGrid>
      </SectionGroup>
    </SectionGroup>
  );
}

function CloseChecklist({
  data,
}: {
  data: YearEndPreviewResponse;
}): JSX.Element {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { t } = scopedTranslation.scopedT(locale);
  const scope = { companyId: data.companyScope };
  const actionFor = (
    step: YearEndPreviewResponse["checklist"][number],
  ): { label: string; run: () => void } | undefined => {
    if (!interactive || responseOnly || step.status !== "blocked") {
      return undefined;
    }
    if (
      step.step === "opening" &&
      !data.openingPeriodId &&
      step.reasons.includes("openingPeriod") &&
      !step.reasons.includes("openingActivity")
    ) {
      return {
        label: createPeriodCopy.scopedT(locale).t("post.titleShort"),
        run: () => {
          void import("../period/create/definition").then(
            ({ default: endpoint }) => {
              if (
                permissionsRegistry.validateEndpointAccess(
                  endpoint.POST,
                  user,
                  platform,
                ).allowed
              ) {
                const startDate = new Date(data.summary.nextFrom);
                const endDate = new Date(
                  Date.UTC(
                    startDate.getUTCFullYear(),
                    startDate.getUTCMonth() + 1,
                    0,
                  ),
                );
                const name = new Intl.DateTimeFormat(toIntlLocale(locale), {
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                }).format(startDate);
                navigation.push(endpoint.POST, {
                  data: { ...scope, startDate, endDate, name },
                });
              }
              return undefined;
            },
          );
        },
      };
    }
    if (step.step === "periods" || step.step === "opening") {
      return {
        label: t("checklist.actions.periods"),
        run: () => {
          void import("../period/list/definition").then(
            ({ default: endpoint }) => {
              if (
                permissionsRegistry.validateEndpointAccess(
                  endpoint.GET,
                  user,
                  platform,
                ).allowed
              ) {
                navigation.push(endpoint.GET, { data: scope });
              }
              return undefined;
            },
          );
        },
      };
    }
    if (step.step === "ledger") {
      const [reason] = step.reasons;
      return {
        label:
          reason === "drafts" || reason === "empty"
            ? t("checklist.actions.journal")
            : t("checklist.actions.balance"),
        run: () => {
          if (reason === "drafts" || reason === "empty") {
            void import("../journal/list/definition").then(
              ({ default: endpoint }) => {
                if (
                  permissionsRegistry.validateEndpointAccess(
                    endpoint.GET,
                    user,
                    platform,
                  ).allowed
                ) {
                  navigation.push(endpoint.GET, {
                    data: {
                      ...scope,
                      dateFrom: data.summary.from,
                      dateTo: data.summary.through,
                      status:
                        reason === "drafts"
                          ? JournalEntryStatus.DRAFT
                          : undefined,
                    },
                  });
                }
                return undefined;
              },
            );
            return;
          }
          void import("../reports/trial-balance/definition").then(
            ({ default: endpoint }) => {
              if (
                permissionsRegistry.validateEndpointAccess(
                  endpoint.GET,
                  user,
                  platform,
                ).allowed
              ) {
                navigation.push(endpoint.GET, {
                  data: { ...scope, asOfDate: new Date(data.summary.through) },
                });
              }
              return undefined;
            },
          );
        },
      };
    }
    if (step.step === "setup") {
      return {
        label: t("checklist.actions.accounts"),
        run: () => {
          void import("../account/list/definition").then(
            ({ default: endpoint }) => {
              if (
                permissionsRegistry.validateEndpointAccess(
                  endpoint.GET,
                  user,
                  platform,
                ).allowed
              ) {
                navigation.push(endpoint.GET, { data: scope });
              }
              return undefined;
            },
          );
        },
      };
    }
    return undefined;
  };

  return (
    <SectionGroup title={t("checklist.title")}>
      <Div className="flex flex-col divide-y">
        {data.checklist.map((step) => {
          const action = actionFor(step);
          return (
            <Div
              key={step.step}
              className={
                step.next && step.step !== "posting"
                  ? "rounded-sm bg-primary/5 p-3"
                  : "px-3 py-2.5"
              }
            >
              <Div className="flex flex-wrap items-start justify-between gap-2">
                <Div className="flex min-w-0 flex-col gap-1">
                  {step.next && step.step !== "posting" && (
                    <Span className="text-xs font-medium text-primary">
                      {t("checklist.next")}
                    </Span>
                  )}
                  <Span className="text-sm font-medium">
                    {t(`checklist.steps.${step.step}`)}
                  </Span>
                  {step.reasons.map((code) => (
                    <Span key={code} className="text-sm text-muted-foreground">
                      {t(`blockers.${code}`)}
                    </Span>
                  ))}
                  {step.step === "setup" && data.missingAccounts.length > 0 && (
                    <Span className="text-sm text-muted-foreground">
                      {t("missingAccountsList", {
                        codes: data.missingAccounts.join(", "),
                      })}
                    </Span>
                  )}
                </Div>
                <StatusPill
                  status={step.status}
                  label={t(`checklist.status.${step.status}`)}
                  variant={
                    step.status === "done"
                      ? "success"
                      : step.status === "blocked"
                        ? "warning"
                        : "muted"
                  }
                />
              </Div>
              {action && (
                <Button
                  type="button"
                  className="mt-2"
                  size="sm"
                  variant="outline"
                  onClick={action.run}
                >
                  {action.label}
                </Button>
              )}
            </Div>
          );
        })}
      </Div>
    </SectionGroup>
  );
}

function formatClosingAmount(
  locale: ReturnType<typeof useWidgetLocale>,
  missing: string,
): (amount: string | null) => string {
  const formatter = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
  return (amount: string | null): string => {
    if (amount === null) {
      return missing;
    }
    const units = amountUnits(amount);
    return `${units < 0 ? "−" : ""}${formatJournalUnits(units < 0 ? -units : units, formatter)}`;
  };
}

function PreviewDetails({
  data,
}: {
  data: YearEndPreviewResponse;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { summary, plan, accounts, receipt } = data;
  const decimal = formatClosingAmount(locale, t("unavailable"));
  return (
    <Div className="flex flex-col gap-4">
      {isPendingReviewProfile(summary.profile) && (
        <ResultBanner
          variant="warning"
          title={t("pendingReview.title")}
          message={t("pendingReview.message")}
        />
      )}
      {receipt && <Receipt receipt={receipt} />}
      {data.blockers.includes("empty") && (
        <ResultBanner
          variant="info"
          title={t("checklist.nothingTitle")}
          message={t("checklist.nothingHint")}
        />
      )}
      <CloseChecklist data={data} />
      {accounts.length > 0 && (
        <SectionGroup title={t("accounts")} collapsible>
          <Div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("account")}</TableHead>
                  <TableHead>{t("opening")}</TableHead>
                  <TableHead>{t("debit")}</TableHead>
                  <TableHead>{t("credit")}</TableHead>
                  <TableHead>{t("closing")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.code}>
                    <TableCell>{`${account.code} ${account.name}`}</TableCell>
                    <TableCell>{decimal(account.opening)}</TableCell>
                    <TableCell>{decimal(account.debit)}</TableCell>
                    <TableCell>{decimal(account.credit)}</TableCell>
                    <TableCell>{decimal(account.closing)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Div>
        </SectionGroup>
      )}
      {plan.length > 0 && (
        <SectionGroup title={t("plan")} collapsible>
          <Div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("entry")}</TableHead>
                  <TableHead>{t("debit")}</TableHead>
                  <TableHead>{t("credit")}</TableHead>
                  <TableHead>{t("amount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plan.map((line) => (
                  <TableRow
                    key={`${line.stage}/${line.debitCode}/${line.creditCode}`}
                  >
                    <TableCell>{t(`stage.${line.stage}`)}</TableCell>
                    <TableCell>{line.debitCode}</TableCell>
                    <TableCell>{line.creditCode}</TableCell>
                    <TableCell>{decimal(line.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Div>
        </SectionGroup>
      )}
    </Div>
  );
}

function CloseSnapshot({
  summary,
}: {
  summary: YearEndPreviewResponse["summary"];
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const decimal = formatClosingAmount(
    locale,
    t(summary.profile ? "checklist.steps.ledger" : "checklist.steps.setup"),
  );
  return (
    <SectionGroup title={t("summary")}>
      <DetailGrid>
        <DetailField label={t("debit")} value={decimal(summary.debit)} />
        <DetailField label={t("credit")} value={decimal(summary.credit)} />
        <DetailField
          label={t("difference")}
          value={decimal(summary.difference)}
        />
        <DetailField
          label={t("beforeTax")}
          value={decimal(summary.beforeTax)}
        />
        <DetailField
          label={t("currentTax")}
          value={decimal(summary.currentTax)}
        />
        <DetailField label={t("result")} value={decimal(summary.result)} />
        {summary.retainedProfit && summary.retainedLoss && (
          <DetailField
            label={t("retained")}
            value={`${summary.retainedProfit} / ${summary.retainedLoss}`}
          />
        )}
      </DetailGrid>
    </SectionGroup>
  );
}

export function YearEndPreviewWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const activeCompany = useToolCompanyId();
  const companyId = form?.watch("companyId");
  const yearInput = form?.watch("year");
  const year = yearSchema.safeParse(yearInput).data;
  const showForm = interactive && !responseOnly;
  useEffect(() => {
    if (showForm && activeCompany && activeCompany !== companyId) {
      form?.setValue("companyId", activeCompany);
      if (!form?.getFieldState("year").isDirty) {
        form?.setValue("year", undefined);
      }
    }
  }, [activeCompany, companyId, form, showForm]);
  useEffect(() => {
    if (
      showForm &&
      year === undefined &&
      data?.companyScope === (activeCompany ?? companyId) &&
      data?.yearScope !== undefined
    ) {
      form?.setValue("year", data.yearScope);
    }
  }, [activeCompany, companyId, data, form, showForm, year]);
  const matching =
    data &&
    (!showForm ||
      (data.companyScope === (activeCompany ?? companyId) &&
        (yearInput === undefined || data.yearScope === year)));

  const dateRange = (from: string, through: string): string =>
    `${formatDocDate(from, locale)} – ${formatDocDate(through, locale)}`;
  const summary = matching && data ? data.summary : undefined;
  const token = matching && data && !data.receipt ? data.previewToken : null;

  return (
    <AdminRecordDetail
      title={t("title")}
      subtitle={t("description")}
      summary={
        summary
          ? [
              {
                key: "range",
                label: t("range"),
                value: dateRange(summary.from, summary.through),
              },
              {
                key: "next",
                label: t("nextFrom"),
                value: formatDocDate(summary.nextFrom, locale),
              },
              {
                key: "currency",
                label: t("currency"),
                value: summary.currency || t("checklist.steps.setup"),
              },
            ]
          : undefined
      }
      inlineAction={
        summary &&
        !data?.blockers.includes("empty") && (
          <CloseSnapshot summary={summary} />
        )
      }
      nextAction={
        showForm && token && data
          ? {
              key: "confirm-close",
              label: t("review"),
              detail: t("checklist.steps.posting"),
              onClick: () => {
                navigation.push(definition.POST, {
                  data: {
                    companyId: data.companyScope,
                    year: data.yearScope,
                    previewToken: token,
                  },
                });
              },
            }
          : undefined
      }
    >
      <FormAlertWidget field={{}} />
      {showForm && (
        <Div className="flex flex-wrap items-end gap-3">
          {!activeCompany && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={children.companyId}
            />
          )}
          {data?.fiscalYears?.length ? (
            <Div className="flex min-w-0 flex-col gap-1">
              <Label htmlFor="fiscal-close-year">{t("range")}</Label>
              <Select
                value={String(year ?? data.yearScope)}
                onValueChange={(value) => {
                  form?.setValue("year", Number(value), { shouldDirty: true });
                  onSubmit?.();
                }}
              >
                <SelectTrigger id="fiscal-close-year" className="min-w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {data.fiscalYears.map((option) => (
                    <SelectItem key={option.year} value={String(option.year)}>
                      {dateRange(option.from, option.through)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
          ) : yearInput !== undefined ? (
            <IntFieldWidget fieldName="year" field={children.year} />
          ) : null}
          {!data?.fiscalYears?.length && (
            <SubmitButtonWidget<typeof definition.GET>
              field={{ text: "preview" }}
            />
          )}
        </Div>
      )}
      {matching && <PreviewDetails data={data} />}
    </AdminRecordDetail>
  );
}

export function YearEndConfirmWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const activeCompany = useToolCompanyId();
  const companyId = form?.watch("companyId");
  const yearInput = form?.watch("year");
  const year = yearSchema.safeParse(yearInput).data;
  const reviewToken = form?.watch("previewToken");
  const selectedCompany = activeCompany ?? companyId;
  const receipt =
    data?.receipt &&
    (!interactive ||
      responseOnly ||
      (data.companyScope === selectedCompany && data.yearScope === year))
      ? data.receipt
      : undefined;
  const showForm = interactive && !responseOnly && !receipt;
  const ready = showForm && Boolean(selectedCompany && year);
  const previous = useRef({ companyId: selectedCompany, year });
  const options = useMemo(
    () => ({
      read: {
        queryOptions: { enabled: ready },
        initialState: { companyId: selectedCompany ?? "", year },
      },
    }),
    [ready, selectedCompany, year],
  );
  const read = useEndpoint({ GET: definition.GET }, options, logger, user).read;
  const check = read?.response;
  const preview =
    check?.success &&
    check.data.companyScope === selectedCompany &&
    check.data.yearScope === year
      ? check.data
      : undefined;

  useEffect(() => {
    if (!showForm || !form) {
      return;
    }
    if (activeCompany && companyId !== activeCompany) {
      form.setValue("companyId", activeCompany);
    }
    if (
      previous.current.companyId !== selectedCompany ||
      previous.current.year !== year
    ) {
      previous.current = { companyId: selectedCompany, year };
      form.setValue("previewToken", "");
      form.setValue("confirm", false);
      for (const label of evidenceLabels) {
        form.resetField(label);
      }
      form.resetField("assessedTax");
      return;
    }
    if (!reviewToken && preview?.previewToken && !read?.isFetching) {
      form.setValue("previewToken", preview.previewToken);
    }
  }, [
    activeCompany,
    companyId,
    form,
    preview?.previewToken,
    read?.isFetching,
    reviewToken,
    selectedCompany,
    showForm,
    year,
  ]);
  const reviewed =
    preview?.previewToken && preview.previewToken === reviewToken;
  const canSubmit =
    reviewed && companyId === selectedCompany && !read?.isFetching;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        title={t("confirmTitle")}
        subtitle={t("confirmDescription")}
      />
      <FormAlertWidget field={{}} />
      {receipt && <Receipt receipt={receipt} />}
      {showForm && (
        <>
          <Div className="grid gap-3 rounded-xl border bg-card p-4 @lg:grid-cols-3 @lg:items-end">
            {!activeCompany && (
              <EntityPickerFieldWidget
                fieldName="companyId"
                field={children.companyId}
              />
            )}
            <IntFieldWidget fieldName="year" field={children.year} />
          </Div>
          {ready && read?.isFetching && <LoadingBlock message={t("review")} />}
          {ready && check?.success === false && (
            <ResultBanner
              variant="danger"
              title={t("errors.server")}
              message={check.message}
            />
          )}
          {preview && <PreviewDetails data={preview} />}
          {preview?.previewToken && reviewToken && !reviewed && (
            <ResultBanner variant="warning" title={t("errors.conflict")}>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form?.setValue("previewToken", "");
                  form?.setValue("confirm", false);
                  void read?.refetch();
                }}
              >
                {t("preview")}
              </Button>
            </ResultBanner>
          )}
          {canSubmit && (
            <SectionGroup
              title={t("evidenceTitle")}
              subtitle={t("evidenceDescription")}
            >
              {evidenceLabels.map((label) => (
                <TextFieldWidget
                  key={label}
                  fieldName={label}
                  field={children[label]}
                />
              ))}
              <TextFieldWidget
                fieldName="assessedTax"
                field={children.assessedTax}
              />
              <BooleanFieldWidget
                fieldName="confirm"
                field={children.confirm}
              />
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "confirmTitle" }}
              />
            </SectionGroup>
          )}
          {navigation.canGoBack && (
            <Button
              type="button"
              className="self-start"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              {t("back")}
            </Button>
          )}
        </>
      )}
    </WidgetShell>
  );
}
