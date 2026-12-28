"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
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
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useState } from "react";

import {
  ReportCompanyPicker,
  ReportReadState,
} from "@/chart-of-accounts/reports/balance-sheet/report-controls";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { DIMENSION_TYPES, type DimensionType } from "../enum";
import definitions from "./definition";

const ALL_TYPES = "__all__";

function isDimensionType(value: string): value is DimensionType {
  return DIMENSION_TYPES.some((item) => item === value);
}

export function DimensionsManageWidget(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const response = useWidgetResponse();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const onPick =
    usePickerCallback<
      (typeof definitions.GET.types.ResponseOutput.dimensions)[number]
    >();
  const showInputs = interactive && !responseOnly;

  const companyId = form.watch("companyId") ?? toolCompanyId;
  const dimensionTypeFilter = form.watch("dimensionType");

  useEffect(() => {
    if (onPick || !showInputs || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [form, onPick, showInputs, toolCompanyId]);

  const activeCompanyId = companyId || data?.reportCompanyId;
  const hasCompany = Boolean(activeCompanyId);
  const ready =
    response?.success !== false &&
    Boolean(data?.reportCompanyId) &&
    (!companyId || data?.reportCompanyId === companyId);

  const [actionError, setActionError] = useState<string | null>(null);

  const activeDimensions = (data?.dimensions ?? []).filter(
    (item) => item.isActive,
  );

  const saveMutation = useApiMutation(
    definitions.POST,
    logger,
    user,
    definitions.POST.options?.mutationOptions,
  );

  const submitSave = async (
    payload: typeof definitions.POST.types.RequestOutput,
  ): Promise<boolean> => {
    setActionError(null);
    const result = await saveMutation.mutateAsync({ requestData: payload });
    if (!result.success) {
      setActionError(result.message);
      return false;
    }
    return true;
  };

  const openForm = (
    formData: Partial<typeof definitions.POST.types.RequestOutput>,
  ): void =>
    navigation.push(definitions.POST, {
      data: { companyId: activeCompanyId, ...formData },
    });
  const newDimension = (): void =>
    openForm({ action: "CREATE_DIMENSION", dimensionType: "COST_CENTRE" });
  const newRule = (): void =>
    openForm({
      action: "CREATE_RULE",
      priority: 100,
      dimensionId:
        activeDimensions.length === 1 ? activeDimensions[0]?.id : undefined,
    });

  const setInUse = async (
    dimensionId: string,
    isActive: boolean,
  ): Promise<void> => {
    if (activeCompanyId) {
      await submitSave({
        companyId: activeCompanyId,
        action: isActive ? "UPDATE_DIMENSION" : "DEACTIVATE_DIMENSION",
        dimensionId,
        ...(isActive ? { isActive } : {}),
      });
    }
  };

  const handleDeleteRule = async (ruleId: string): Promise<void> => {
    if (!activeCompanyId) {
      return;
    }
    await submitSave({
      companyId: activeCompanyId,
      action: "DELETE_RULE",
      ruleId,
    });
  };

  const handleOpenReport = (): void => {
    void import("../report/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: activeCompanyId ? { companyId: activeCompanyId } : undefined,
      }),
    );
  };

  const handleOpenAllocate = (): void => {
    void import("../allocate/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: activeCompanyId
          ? { companyId: activeCompanyId, mode: "ALLOCATE" }
          : undefined,
      }),
    );
  };

  const activeRules = (data?.rules ?? []).filter((item) => item.isActive);

  if (onPick) {
    return (
      <WidgetShell layout="compact">
        <FormAlertWidget field={{}} />
        {ready && activeDimensions.length > 0 ? (
          activeDimensions.map((dimension) => (
            <ListItem
              key={dimension.id}
              title={dimension.name}
              subtitle={t(`dimensionType.${dimension.dimensionType}`)}
              onClick={() => onPick(dimension)}
            />
          ))
        ) : ready ? (
          <EmptyBlock title={t("widget.noDimensions")} />
        ) : response?.success === false ? null : (
          <LoadingBlock />
        )}
      </WidgetShell>
    );
  }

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
                onClick={handleOpenAllocate}
              >
                {t("widget.openAllocate")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenReport}
              >
                {t("widget.openReport")}
              </Button>
              {data?.canWrite && (
                <Button type="button" size="sm" onClick={newDimension}>
                  {t("widget.newDimension")}
                </Button>
              )}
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
          <Div className="w-48">
            <Select
              value={dimensionTypeFilter ?? ALL_TYPES}
              onValueChange={(value) => {
                if (value === ALL_TYPES) {
                  form.setValue("dimensionType", undefined, {
                    shouldDirty: true,
                  });
                } else if (isDimensionType(value)) {
                  form.setValue("dimensionType", value, { shouldDirty: true });
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("widget.allTypes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_TYPES}>
                  {t("widget.allTypes")}
                </SelectItem>
                {DIMENSION_TYPES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`dimensionType.${item}`)}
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
          <Div className="grid grid-cols-2 gap-3 @md:grid-cols-3">
            <MetricCard
              label={t("widget.dimensionCount")}
              value={String(activeDimensions.length)}
            />
            <MetricCard
              label={t("widget.ruleCount")}
              value={String(activeRules.length)}
            />
          </Div>

          {showInputs && !data.canWrite && (
            <Span className="text-xs text-muted-foreground">
              {t("widget.readOnlyHint")}
            </Span>
          )}

          <Div className="rounded-md border overflow-hidden">
            <Div className="border-b px-4 py-3">
              <Span className="text-sm font-semibold">
                {t("widget.dimensionsSection")}
              </Span>
            </Div>
            {data.dimensions.length === 0 ? (
              <Div className="p-6">
                <EmptyBlock
                  title={t("widget.noDimensions")}
                  message={t("widget.noDimensionsHint")}
                  action={
                    showInputs && data.canWrite
                      ? {
                          label: t("widget.newDimension"),
                          onClick: newDimension,
                        }
                      : undefined
                  }
                />
              </Div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("widget.colCode")}</TableHead>
                    <TableHead>{t("widget.colName")}</TableHead>
                    <TableHead>{t("widget.colType")}</TableHead>
                    <TableHead>{t("widget.colStatus")}</TableHead>
                    <TableHead className="text-right">
                      {t("widget.colAllocations")}
                    </TableHead>
                    {showInputs && data.canWrite && (
                      <TableHead className="text-right">
                        {t("widget.colActions")}
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.dimensions.map((dim) => (
                    <TableRow key={dim.id}>
                      <TableCell className="font-mono text-xs font-medium">
                        {dim.code}
                      </TableCell>
                      <TableCell>
                        <Div className="flex flex-col">
                          <Span className="font-medium">{dim.name}</Span>
                          {dim.description && (
                            <Span className="text-xs text-muted-foreground">
                              {dim.description}
                            </Span>
                          )}
                        </Div>
                      </TableCell>
                      <TableCell>
                        <StatusPill
                          status={dim.dimensionType}
                          variant="info"
                          label={t(`dimensionType.${dim.dimensionType}`)}
                        />
                      </TableCell>
                      <TableCell>
                        <StatusPill
                          status={dim.isActive ? "active" : "inactive"}
                          variant={dim.isActive ? "success" : "muted"}
                          label={
                            dim.isActive
                              ? t("widget.active")
                              : t("widget.inactive")
                          }
                        />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {dim.allocationCount}
                      </TableCell>
                      {showInputs && data.canWrite && (
                        <TableCell className="text-right">
                          <Div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                openForm({
                                  action: "UPDATE_DIMENSION",
                                  dimensionId: dim.id,
                                  dimensionType: dim.dimensionType,
                                  code: dim.code,
                                  name: dim.name,
                                  description: dim.description,
                                  isActive: dim.isActive,
                                })
                              }
                            >
                              {t("widget.editBtn")}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={saveMutation.isPending}
                              onClick={() => {
                                void setInUse(dim.id, !dim.isActive);
                              }}
                            >
                              {dim.isActive
                                ? t("widget.deactivateBtn")
                                : t("widget.reactivateBtn")}
                            </Button>
                          </Div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Div>

          <Div className="rounded-md border overflow-hidden">
            <Div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
              <Span className="text-sm font-semibold">
                {t("widget.rulesSection")}
              </Span>
              {showInputs && data.canWrite && activeDimensions.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={newRule}
                >
                  {t("widget.newRule")}
                </Button>
              )}
            </Div>
            {data.rules.length === 0 ? (
              <Div className="p-6">
                <EmptyBlock title={t("widget.noRules")} />
              </Div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("fields.dimensionId")}</TableHead>
                    <TableHead>{t("widget.colAccount")}</TableHead>
                    <TableHead>{t("widget.colKeyword")}</TableHead>
                    <TableHead className="text-right">
                      {t("widget.colPriority")}
                    </TableHead>
                    {showInputs && data.canWrite && (
                      <TableHead className="text-right">
                        {t("widget.colActions")}
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <Span className="font-mono text-xs mr-1.5">
                          {rule.dimensionCode}
                        </Span>
                        <Span>{rule.dimensionName}</Span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {rule.accountCode
                          ? `${rule.accountCode} ${rule.accountName ?? ""}`
                          : t("widget.anyAccount")}
                      </TableCell>
                      <TableCell className="text-xs">
                        {rule.keywordPattern ?? t("widget.anyKeyword")}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-xs">
                        {rule.priority}
                      </TableCell>
                      {showInputs && data.canWrite && (
                        <TableCell className="text-right">
                          <Div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                openForm({
                                  action: "UPDATE_RULE",
                                  ruleId: rule.id,
                                  dimensionId: rule.dimensionId,
                                  accountId: rule.accountId,
                                  keywordPattern: rule.keywordPattern,
                                  priority: rule.priority,
                                  isActive: rule.isActive,
                                })
                              }
                            >
                              {t("widget.editBtn")}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={saveMutation.isPending}
                              onClick={() => {
                                void handleDeleteRule(rule.id);
                              }}
                            >
                              {t("widget.deleteRuleBtn")}
                            </Button>
                          </Div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Div>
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
