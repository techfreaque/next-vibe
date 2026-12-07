"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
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
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { BUDGET_STATUSES, type BudgetStatus } from "../enum";
import definitions from "./definition";

const ALL_STATUSES = "__all__";

function isBudgetStatus(value: string): value is BudgetStatus {
  return BUDGET_STATUSES.some((item) => item === value);
}

function statusVariant(status: BudgetStatus): StatusPillVariant {
  if (status === "ACTIVE") {
    return "success";
  }
  if (status === "DRAFT") {
    return "warning";
  }
  return "muted";
}

interface BudgetsSaveWidgetProps {
  field: (typeof definitions.POST)["fields"];
}

export function BudgetsManageWidget(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const showInputs = interactive && !responseOnly;

  const companyId = form.watch("companyId") ?? toolCompanyId;
  const statusFilter = form.watch("status");

  useEffect(() => {
    if (!showInputs || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [form, showInputs, toolCompanyId]);

  const activeCompanyId = companyId || data?.reportCompanyId;
  const hasCompany = Boolean(activeCompanyId);
  const ready =
    response?.success !== false &&
    Boolean(data?.reportCompanyId) &&
    (!companyId || data?.reportCompanyId === companyId);

  const [newName, setNewName] = useState("");
  const [newYear, setNewYear] = useState<number>(() =>
    new Date().getUTCFullYear(),
  );
  const [newCurrency, setNewCurrency] = useState("EUR");
  const [actionError, setActionError] = useState<string | null>(null);

  const saveMutation = useApiMutation(
    definitions.POST,
    logger,
    user,
    definitions.POST.options?.mutationOptions,
  );

  const handleCreateBudget = async (): Promise<void> => {
    if (!activeCompanyId || !newName.trim()) {
      return;
    }
    setActionError(null);
    const result = await saveMutation.mutateAsync({
      requestData: {
        companyId: activeCompanyId,
        action: "CREATE_BUDGET",
        name: newName.trim(),
        fiscalYear: Number.isFinite(newYear)
          ? newYear
          : new Date().getUTCFullYear(),
        currency: newCurrency.trim().toUpperCase() || "EUR",
        status: "DRAFT",
      },
    });
    if (!result.success) {
      setActionError(result.message);
      return;
    }
    setNewName("");
  };

  const handleSetStatus = async (
    budgetId: string,
    status: BudgetStatus,
  ): Promise<void> => {
    if (!activeCompanyId) {
      return;
    }
    setActionError(null);
    const result = await saveMutation.mutateAsync({
      requestData: {
        companyId: activeCompanyId,
        action: "SET_STATUS",
        budgetId,
        status,
      },
    });
    if (!result.success) {
      setActionError(result.message);
    }
  };

  const handleOpenVariance = (budgetId?: string): void => {
    void import("../variance/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: {
          companyId: activeCompanyId,
          budgetId,
        },
      }),
    );
  };

  const handleOpenDimensions = (): void => {
    void import("@/chart-of-accounts/dimensions/manage/definition").then(
      (mod) =>
        navigation.push(mod.default.GET, {
          data: activeCompanyId ? { companyId: activeCompanyId } : undefined,
        }),
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("manage.title")}
        subtitle={t("manage.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive ? (
            <Div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenDimensions}
              >
                {t("widget.openDimensions")}
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => handleOpenVariance()}
              >
                {t("widget.openVariance")}
              </Button>
            </Div>
          ) : undefined
        }
      />

      {showInputs && (
        <ReportControls collapsible={false}>
          <ReportCompanyPicker
            selectedId={companyId}
            reportId={data?.reportCompanyId}
            reportName={data?.reportCompanyName}
            onChange={(id) =>
              form.setValue("companyId", id, { shouldDirty: true })
            }
          />
          <Div className="w-44">
            <Select
              value={statusFilter ?? ALL_STATUSES}
              onValueChange={(value) => {
                if (value === ALL_STATUSES) {
                  form.setValue("status", undefined, { shouldDirty: true });
                } else if (isBudgetStatus(value)) {
                  form.setValue("status", value, { shouldDirty: true });
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("widget.allStatuses")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_STATUSES}>
                  {t("widget.allStatuses")}
                </SelectItem>
                {BUDGET_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`status.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
        </ReportControls>
      )}

      {hasCompany && response?.success !== false && (
        <FormAlertWidget field={{}} />
      )}
      {actionError && (
        <Div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </Div>
      )}

      {ready && data ? (
        <Div className="flex flex-col gap-5">
          {showInputs && !data.canWrite && (
            <Span className="text-xs text-muted-foreground">
              {t("widget.readOnlyHint")}
            </Span>
          )}

          {showInputs && data.canWrite && (
            <Div className="rounded-md border bg-card p-4 flex flex-col gap-3">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.createBudgetTitle")}
              </Span>
              <Div className="grid grid-cols-1 gap-2 @md:grid-cols-4">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={t("placeholders.name")}
                />
                <Input
                  type="number"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  placeholder={t("fields.fiscalYear")}
                />
                <Input
                  value={newCurrency}
                  onChange={(e) => setNewCurrency(e.target.value.toUpperCase())}
                  placeholder={t("placeholders.currency")}
                />
                <Button
                  type="button"
                  disabled={saveMutation.isPending || !newName.trim()}
                  onClick={() => {
                    void handleCreateBudget();
                  }}
                >
                  {t("widget.createBudgetBtn")}
                </Button>
              </Div>
            </Div>
          )}

          <Div className="rounded-md border overflow-hidden">
            <Div className="px-4 py-2.5 bg-muted/50 border-b">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.budgetsSection", { count: data.budgets.length })}
              </Span>
            </Div>
            {data.budgets.length === 0 ? (
              <Div className="p-6">
                <EmptyBlock title={t("widget.noBudgets")} />
              </Div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("widget.colName")}</TableHead>
                    <TableHead>{t("widget.colYear")}</TableHead>
                    <TableHead>{t("widget.colDimension")}</TableHead>
                    <TableHead>{t("widget.colStatus")}</TableHead>
                    <TableHead className="text-right">
                      {t("widget.colRevenueBudget")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("widget.colExpenseBudget")}
                    </TableHead>
                    {showInputs && (
                      <TableHead className="text-right">
                        {t("widget.colActions")}
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.budgets.map((budget) => (
                    <TableRow key={budget.id}>
                      <TableCell className="font-medium">
                        {budget.name}
                      </TableCell>
                      <TableCell className="tabular-nums text-xs">
                        {`${budget.fiscalYear} (${budget.currency})`}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {budget.dimensionCode
                          ? `${budget.dimensionCode} — ${budget.dimensionName ?? ""}`
                          : t("widget.companyWide")}
                      </TableCell>
                      <TableCell>
                        <StatusPill
                          status={budget.status}
                          variant={statusVariant(budget.status)}
                          label={t(`status.${budget.status}`)}
                        />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatMoney(
                          budget.totalRevenueBudget,
                          budget.currency,
                          locale,
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatMoney(
                          budget.totalExpenseBudget,
                          budget.currency,
                          locale,
                        )}
                      </TableCell>
                      {showInputs && (
                        <TableCell className="text-right">
                          <Div className="flex justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenVariance(budget.id)}
                            >
                              {t("widget.openVariance")}
                            </Button>
                            {data.canWrite && budget.status === "DRAFT" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="default"
                                disabled={saveMutation.isPending}
                                onClick={() => {
                                  void handleSetStatus(budget.id, "ACTIVE");
                                }}
                              >
                                {t("widget.activateBtn")}
                              </Button>
                            )}
                            {data.canWrite && budget.status === "ACTIVE" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={saveMutation.isPending}
                                onClick={() => {
                                  void handleSetStatus(budget.id, "ARCHIVED");
                                }}
                              >
                                {t("widget.archiveBtn")}
                              </Button>
                            )}
                          </Div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Div>

          {data.selectedBudgetLines.length > 0 && (
            <Div className="rounded-md border overflow-hidden">
              <Div className="px-4 py-2.5 bg-muted/50 border-b">
                <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("widget.linesSection", {
                    count: data.selectedBudgetLines.length,
                  })}
                </Span>
              </Div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("widget.colAccount")}</TableHead>
                    <TableHead>{t("widget.colMonth")}</TableHead>
                    <TableHead className="text-right">
                      {t("widget.colBudget")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.selectedBudgetLines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell>
                        <Span className="font-mono text-xs mr-2 text-muted-foreground">
                          {line.accountCode}
                        </Span>
                        <Span>{line.accountName}</Span>
                      </TableCell>
                      <TableCell className="text-xs">
                        {t("widget.monthLabel", { month: line.month })}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatMoney(
                          line.budgetAmount,
                          data.budgets[0]?.currency ?? "EUR",
                          locale,
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          )}
        </Div>
      ) : (
        <ReportReadState
          hasCompany={hasCompany}
          companyPrompt={t("widget.selectCompany")}
        />
      )}
    </WidgetShell>
  );
}

export function BudgetsSaveWidget({
  field: { children },
}: BudgetsSaveWidgetProps): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("manage.saveTitle")}
        subtitle={t("manage.saveDescription")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      <Div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
        <SelectFieldWidget fieldName="action" field={children.action} />
        <TextFieldWidget fieldName="name" field={children.name} />
        <NumberFieldWidget fieldName="fiscalYear" field={children.fiscalYear} />
        <TextFieldWidget fieldName="currency" field={children.currency} />
        <SelectFieldWidget fieldName="status" field={children.status} />
      </Div>
      <SubmitButtonWidget field={{ text: "manage.saveTitleShort" }} />
    </WidgetShell>
  );
}
