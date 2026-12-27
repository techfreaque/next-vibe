"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { ReportControls } from "next-vibe/unified-ui/templates/report/controls";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useState } from "react";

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

interface DimensionsSaveWidgetProps {
  field: (typeof definitions.POST)["fields"];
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

  const [newType, setNewType] = useState<DimensionType>("COST_CENTRE");
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [ruleDimId, setRuleDimId] = useState("");
  const [ruleKeyword, setRuleKeyword] = useState("");
  const [rulePriority, setRulePriority] = useState<number>(100);
  const [actionError, setActionError] = useState<string | null>(null);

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

  const handleCreateDimension = async (): Promise<void> => {
    if (!activeCompanyId || !newCode.trim() || !newName.trim()) {
      return;
    }
    const ok = await submitSave({
      companyId: activeCompanyId,
      action: "CREATE_DIMENSION",
      dimensionType: newType,
      code: newCode.trim(),
      name: newName.trim(),
      description: newDescription.trim() || undefined,
    });
    if (ok) {
      setNewCode("");
      setNewName("");
      setNewDescription("");
    }
  };

  const handleDeactivateDimension = async (
    dimensionId: string,
  ): Promise<void> => {
    if (!activeCompanyId) {
      return;
    }
    await submitSave({
      companyId: activeCompanyId,
      action: "DEACTIVATE_DIMENSION",
      dimensionId,
    });
  };

  const handleCreateRule = async (): Promise<void> => {
    if (!activeCompanyId || !ruleDimId || !ruleKeyword.trim()) {
      return;
    }
    const ok = await submitSave({
      companyId: activeCompanyId,
      action: "CREATE_RULE",
      dimensionId: ruleDimId,
      keywordPattern: ruleKeyword.trim(),
      priority: Number.isFinite(rulePriority) ? rulePriority : 100,
    });
    if (ok) {
      setRuleKeyword("");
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

  const activeDimensions = (data?.dimensions ?? []).filter(
    (item) => item.isActive,
  );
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
                variant="default"
                size="sm"
                onClick={handleOpenReport}
              >
                {t("widget.openReport")}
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

          {showInputs && data.canWrite && (
            <Div className="rounded-md border bg-card p-4 flex flex-col gap-3">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.newDimension")}
              </Span>
              <Div className="grid grid-cols-1 gap-2 @md:grid-cols-5">
                <Select
                  value={newType}
                  onValueChange={(value) => {
                    if (isDimensionType(value)) {
                      setNewType(value);
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DIMENSION_TYPES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {t(`dimensionType.${item}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder={t("placeholders.code")}
                />
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={t("placeholders.name")}
                />
                <Input
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder={t("placeholders.description")}
                />
                <Button
                  type="button"
                  disabled={
                    saveMutation.isPending || !newCode.trim() || !newName.trim()
                  }
                  onClick={() => {
                    void handleCreateDimension();
                  }}
                >
                  {t("widget.createDimensionBtn")}
                </Button>
              </Div>
            </Div>
          )}

          <Div className="rounded-md border overflow-hidden">
            <Div className="px-4 py-2.5 bg-muted/50 border-b">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.dimensionsSection", {
                  count: data.dimensions.length,
                })}
              </Span>
            </Div>
            {data.dimensions.length === 0 ? (
              <Div className="p-6">
                <EmptyBlock title={t("widget.noDimensions")} />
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
                          {dim.isActive && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={saveMutation.isPending}
                              onClick={() => {
                                void handleDeactivateDimension(dim.id);
                              }}
                            >
                              {t("widget.deactivateBtn")}
                            </Button>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Div>

          {showInputs && data.canWrite && activeDimensions.length > 0 && (
            <Div className="rounded-md border bg-card p-4 flex flex-col gap-3">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.newRule")}
              </Span>
              <Div className="grid grid-cols-1 gap-2 @md:grid-cols-4">
                <Select
                  value={ruleDimId}
                  onValueChange={(value) => setRuleDimId(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("fields.dimensionId")} />
                  </SelectTrigger>
                  <SelectContent>
                    {activeDimensions.map((dim) => (
                      <SelectItem key={dim.id} value={dim.id}>
                        {`${dim.code} — ${dim.name}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={ruleKeyword}
                  onChange={(e) => setRuleKeyword(e.target.value)}
                  placeholder={t("placeholders.keywordPattern")}
                />
                <Input
                  type="number"
                  value={rulePriority}
                  onChange={(e) => setRulePriority(e.target.value)}
                  placeholder={t("fields.priority")}
                />
                <Button
                  type="button"
                  disabled={
                    saveMutation.isPending || !ruleDimId || !ruleKeyword.trim()
                  }
                  onClick={() => {
                    void handleCreateRule();
                  }}
                >
                  {t("widget.createRuleBtn")}
                </Button>
              </Div>
            </Div>
          )}

          <Div className="rounded-md border overflow-hidden">
            <Div className="px-4 py-2.5 bg-muted/50 border-b">
              <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("widget.rulesSection", { count: data.rules.length })}
              </Span>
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
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={saveMutation.isPending}
                            onClick={() => {
                              void handleDeleteRule(rule.id);
                            }}
                          >
                            {t("widget.deleteRuleBtn")}
                          </Button>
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

export function DimensionsSaveWidget({
  field: { children },
}: DimensionsSaveWidgetProps): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definitions.POST>();
  const result = useWidgetValue<typeof definitions.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const companyId = form.watch("companyId");
  const action = form.watch("action") ?? "CREATE_DIMENSION";
  const dimensionId = form.watch("dimensionId");
  const ruleId = form.watch("ruleId");
  const readOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId },
        queryOptions: { enabled: interactive && Boolean(companyId) },
      },
    }),
    [companyId, interactive],
  );
  const read = useEndpoint(definitions, readOptions, logger, user).read;
  const data =
    read?.data?.reportCompanyId === companyId ? read?.data : undefined;
  const editsDimension = action === "UPDATE_DIMENSION";
  const deactivatesDimension = action === "DEACTIVATE_DIMENSION";
  const createsDimension = action === "CREATE_DIMENSION";
  const createsRule = action === "CREATE_RULE";
  const editsRule = action === "UPDATE_RULE";
  const deletesRule = action === "DELETE_RULE";
  const dimensions = data?.dimensions ?? [];
  const rules = data?.rules ?? [];
  const dimension = dimensions.find((item) => item.id === dimensionId);
  const rule = rules.find((item) => item.id === ruleId);
  const options = { shouldDirty: true };
  const selectDimension = (id: string): void => {
    const selected = dimensions.find((item) => item.id === id);
    if (!selected) {
      return;
    }
    form.setValue("dimensionId", selected.id, options);
    if (editsDimension) {
      form.setValue("dimensionType", selected.dimensionType, options);
      form.setValue("code", selected.code, options);
      form.setValue("name", selected.name, options);
      form.setValue("description", selected.description, options);
      form.setValue("isActive", selected.isActive, options);
    }
  };
  const selectRule = (id: string): void => {
    const selected = rules.find((item) => item.id === id);
    if (!selected) {
      return;
    }
    form.setValue("ruleId", selected.id, options);
    if (editsRule) {
      form.setValue("dimensionId", selected.dimensionId, options);
      form.setValue("accountId", selected.accountId, options);
      form.setValue("keywordPattern", selected.keywordPattern, options);
      form.setValue("priority", selected.priority, options);
      form.setValue("isActive", selected.isActive, options);
    }
  };
  const canSubmit =
    data?.canWrite &&
    (createsDimension ||
      ((editsDimension || deactivatesDimension || createsRule) && dimension) ||
      ((editsRule || deletesRule) && rule));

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
      {result && (
        <ResultBanner variant="success" title={t("manage.saveSuccess")} />
      )}
      <Div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={children.companyId}
        />
        <SelectFieldWidget fieldName="action" field={children.action} />
        {(editsRule || deletesRule) && (
          <Select value={rule?.id} onValueChange={selectRule}>
            <SelectTrigger aria-label={t("fields.ruleId")}>
              <SelectValue placeholder={t("fields.ruleId")} />
            </SelectTrigger>
            <SelectContent>
              {rules.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {[
                    item.dimensionCode,
                    item.dimensionName,
                    item.accountName,
                    item.keywordPattern,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {(editsDimension ||
          deactivatesDimension ||
          createsRule ||
          (editsRule && rule)) && (
          <Select value={dimension?.id} onValueChange={selectDimension}>
            <SelectTrigger aria-label={t("fields.dimensionId")}>
              <SelectValue placeholder={t("fields.dimensionId")} />
            </SelectTrigger>
            <SelectContent>
              {dimensions
                .filter((item) => editsDimension || item.isActive)
                .map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {`${item.code} · ${item.name}`}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        )}
        {(createsDimension || (editsDimension && dimension)) && (
          <>
            <SelectFieldWidget
              fieldName="dimensionType"
              field={children.dimensionType}
            />
            <TextFieldWidget fieldName="code" field={children.code} />
            <TextFieldWidget fieldName="name" field={children.name} />
            <TextFieldWidget
              fieldName="description"
              field={children.description}
            />
          </>
        )}
        {companyId && (createsRule || (editsRule && rule)) && (
          <>
            <EntityPickerFieldWidget
              fieldName="accountId"
              field={children.accountId}
              listData={{ companyId, postableOnly: true }}
              selectedLabel={rule?.accountName ?? undefined}
              showPrefilled
            />
            <TextFieldWidget
              fieldName="keywordPattern"
              field={children.keywordPattern}
            />
            <NumberFieldWidget fieldName="priority" field={children.priority} />
          </>
        )}
        {((editsDimension && dimension) || (editsRule && rule)) && (
          <BooleanFieldWidget fieldName="isActive" field={children.isActive} />
        )}
      </Div>
      {read?.response?.success === false && (
        <ResultBanner variant="warning" title={read.response.message} />
      )}
      {canSubmit && (
        <SubmitButtonWidget field={{ text: "manage.saveTitleShort" }} />
      )}
    </WidgetShell>
  );
}
