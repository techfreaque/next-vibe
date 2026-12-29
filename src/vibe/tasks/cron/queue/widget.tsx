/**
 * Cron Queue Widget
 * Upcoming task execution queue sorted by next run time, with countdown timers
 */

"use client";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { BarChart3 } from "next-vibe/ui/components/icons/BarChart3";
import { Clock } from "next-vibe/ui/components/icons/Clock";
import { History } from "next-vibe/ui/components/icons/History";
import { List } from "next-vibe/ui/components/icons/List";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import React, { useCallback, useMemo, useState } from "react";

import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "../../../unified-ui/_shared/use-widget-context";
import { useApiMutation } from "../../../unified-ui/hooks/use-api-mutation";
import { useDirectoryHistory } from "../../../unified-ui/hooks/use-directory-history";
import { NavigateButtonWidget } from "../../../unified-ui/widgets/interactive/navigate-button/widget";
import type {
  CronTaskPriorityDB,
  CronTaskPriorityFilterValue,
  TaskCategoryDB,
  TaskCategoryValue,
} from "../../enum";
import {
  CronTaskHiddenFilter,
  CronTaskPriorityOptions,
  TaskCategoryOptions,
} from "../../enum";
import executeDefinition from "../../execute/definition";
import bulkEndpoints from "../bulk/definition";
import cronHistoryDefinition from "../history/definition";
import { scopedTranslation as historyTranslation } from "../history/i18n";
import cronTasksDefinition from "../tasks/definition";
import { CRON_QUEUE_ALIAS } from "./constants";
import type endpoints from "./definition";
import type { CronQueueListResponseOutput } from "./definition";
import { queueFilterKey } from "./filter-key";
import { BulkToolbar } from "./widget/bulk-toolbar";
import { QueueRow } from "./widget/queue-row";

type Task = CronQueueListResponseOutput["tasks"][number];

interface WidgetProps {
  field: (typeof endpoints.GET)["fields"];
}

export function CronQueueContainer({ field }: WidgetProps): React.JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof endpoints.GET>();
  const { endpointMutations } = useWidgetContext();
  const { push: navigate } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const locale = useWidgetLocale();
  const { t: tPagination } = historyTranslation.scopedT(locale);
  const form = useWidgetForm<typeof endpoints.GET>();
  const saveDirectoryHistory = useDirectoryHistory(
    CRON_QUEUE_ALIAS,
    form.getValues,
  );

  const read = endpointMutations?.read;
  const response = useWidgetResponse();
  const hasError = response?.success === false;
  const isLoading = !hasError && (!data || read?.isLoading);
  const logger = useWidgetLogger();
  const user = useWidgetUser();

  const tasks: Task[] = useMemo(() => data?.tasks ?? [], [data?.tasks]);
  const totalTasks = data?.totalTasks ?? 0;

  // ── Bulk selection state ──────────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const pageIds = useMemo(
    () => JSON.stringify(tasks.map(({ id }) => id).toSorted()),
    [tasks],
  );
  const [selectionPageIds, setSelectionPageIds] = useState(pageIds);
  if (selectionPageIds !== pageIds) {
    setSelectionPageIds(pageIds);
    setSelectedIds(new Set());
  }

  // ── Bulk mutation ─────────────────────────────────────────────────────────
  const bulkMutation = useApiMutation(bulkEndpoints.POST, logger, user);
  const [submittedNames, setSubmittedNames] = useState(
    new Map<string, string>(),
  );

  // ── Search from form state ────────────────────────────────────────────────
  const search = form.watch("search") ?? "";
  const offset = Math.max(
    0,
    Number.parseInt(form.watch("offset") ?? "", 10) || 0,
  );
  const pageSize = Math.max(
    1,
    Number.parseInt(form.watch("limit") ?? "", 10) || 200,
  );
  const changePage = (nextOffset: number): void => {
    setSelectedIds(new Set());
    form.setValue("offset", String(nextOffset), { shouldDirty: true });
  };

  // ── Patch form helper ─────────────────────────────────────────────────────
  const patchForm = useCallback(
    (
      patch: Partial<(typeof endpoints.GET)["types"]["RequestOutput"]>,
    ): void => {
      if (!form) {
        return;
      }
      setSelectedIds(new Set());
      form.setValue("offset", "0", { shouldDirty: true });
      if (patch.priority !== undefined) {
        form.setValue("priority", patch.priority, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });
      }
      if (patch.category !== undefined) {
        form.setValue("category", patch.category, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });
      }
      if (patch.hidden !== undefined) {
        form.setValue("hidden", patch.hidden, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });
      }
    },
    [form],
  );

  // ── Priority filter ───────────────────────────────────────────────────────
  const priorityValue = form.watch("priority");
  const activePriority: typeof CronTaskPriorityFilterValue | "" = useMemo(
    () =>
      Array.isArray(priorityValue) && priorityValue.length === 1
        ? (priorityValue[0] ?? "")
        : "",
    [priorityValue],
  );
  const handlePriorityChange = useCallback(
    (value: (typeof CronTaskPriorityDB)[number] | ""): void => {
      patchForm({ priority: value ? [value] : [] });
    },
    [patchForm],
  );

  // ── Category filter ───────────────────────────────────────────────────────
  const categoryValue = form.watch("category");
  const activeCategory: typeof TaskCategoryValue | "all" = useMemo(
    () =>
      Array.isArray(categoryValue) && categoryValue.length === 1
        ? (categoryValue[0] ?? "")
        : "all",
    [categoryValue],
  );
  const handleCategoryChange = useCallback(
    (value: (typeof TaskCategoryDB)[number] | ""): void => {
      patchForm({ category: value ? [value] : [] });
    },
    [patchForm],
  );

  // ── Hidden filter ─────────────────────────────────────────────────────────
  const hiddenValue = form.watch("hidden");
  const activeHiddenFilter = hiddenValue ?? CronTaskHiddenFilter.ALL;
  const canSelect =
    !hasError &&
    !isLoading &&
    !read?.isFetching &&
    data?.filterKey ===
      queueFilterKey({
        search,
        offset,
        limit: pageSize,
        hidden: activeHiddenFilter,
        priority: priorityValue,
        category: categoryValue,
      });

  const selectedTasks = useMemo(
    () => tasks.filter((task) => selectedIds.has(task.id)),
    [tasks, selectedIds],
  );
  const hasFilters = Boolean(
    search.trim() ||
    priorityValue?.length ||
    categoryValue?.length ||
    activeHiddenFilter !== CronTaskHiddenFilter.ALL,
  );

  // ── Derived selection state ───────────────────────────────────────────────
  const allFilteredSelected =
    tasks.length > 0 && tasks.every((task) => selectedIds.has(task.id));

  // ── Bulk selection handlers ───────────────────────────────────────────────
  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(new Set(tasks.map((task) => task.id)));
  }, [tasks]);

  const handleClearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  // ── Bulk action executor ──────────────────────────────────────────────────
  const executeBulkAction = useCallback(
    (action: "enable" | "disable" | "run" | "delete") => {
      if (!canSelect || bulkMutation.isPending || selectedTasks.length === 0) {
        return;
      }
      const ids = selectedTasks.map((task) => task.id);
      setSubmittedNames(
        new Map(selectedTasks.map((task) => [task.id, task.displayName])),
      );
      void bulkMutation
        .mutateAsync({ requestData: { ids, action } })
        .then(async (result) => {
          if (!result.success) {
            return undefined;
          }
          handleClearSelection();
          const { apiClient } = await import("../../../unified-ui/hooks/store");
          await Promise.all([
            apiClient.refetchEndpoint(cronTasksDefinition.GET, logger),
            endpointMutations?.read?.refetch(),
          ]);
          return undefined;
        });
    },
    [
      canSelect,
      selectedTasks,
      bulkMutation,
      handleClearSelection,
      logger,
      endpointMutations,
    ],
  );

  // ── Navigation handlers ───────────────────────────────────────────────────
  const handleRefresh = useCallback((): void => {
    handleClearSelection();
    void endpointMutations?.read?.refetch?.();
  }, [endpointMutations, handleClearSelection]);

  const handleNavigateTasks = useCallback((): void => {
    saveDirectoryHistory();
    navigate(cronTasksDefinition.GET, {});
  }, [navigate, saveDirectoryHistory]);

  const handleNavigateHistory = useCallback((): void => {
    saveDirectoryHistory();
    navigate(cronHistoryDefinition.GET, {});
  }, [navigate, saveDirectoryHistory]);

  const handleNavigateStats = useCallback((): void => {
    void (async (): Promise<void> => {
      const m = await import("../stats/definition");
      saveDirectoryHistory();
      navigate(m.default.GET, {});
    })();
  }, [navigate, saveDirectoryHistory]);

  const handleCreate = useCallback((): void => {
    saveDirectoryHistory();
    navigate(cronTasksDefinition.POST, {
      popNavigationOnSuccess: 1,
    });
  }, [navigate, saveDirectoryHistory]);

  const handleView = useCallback(
    (task: Task): void => {
      void (async (): Promise<void> => {
        const { default: definition } = await import("../[id]/definition");
        saveDirectoryHistory();
        navigate(definition.GET, { urlPathParams: { id: task.id } });
      })();
    },
    [navigate, saveDirectoryHistory],
  );

  const handleEdit = useCallback(
    (task: Task): void => {
      void (async (): Promise<void> => {
        const { default: definition } = await import("../[id]/definition");
        saveDirectoryHistory();
        // Keep the saved task input in the dialog state and out of the tools URL.
        navigate(definition.PUT, {
          urlPathParams: { id: task.id },
          data: {
            displayName: task.displayName,
            description: task.description,
            schedule: task.schedule,
            enabled: task.enabled,
            hidden: task.hidden,
            priority: task.priority,
            outputMode: task.outputMode,
            timeout: task.timeout ?? undefined,
            retries: task.retries ?? undefined,
            retryDelay: task.retryDelay ?? undefined,
            runOnce: task.runOnce,
            targetInstance: task.targetInstance,
            taskInput: task.taskInput,
          },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        });
      })();
    },
    [navigate, saveDirectoryHistory],
  );

  const handleTaskHistory = useCallback(
    (task: Task): void => {
      saveDirectoryHistory();
      navigate(cronHistoryDefinition.GET, {
        data: { taskId: task.id },
      });
    },
    [navigate, saveDirectoryHistory],
  );

  const handleRun = useCallback(
    (task: Task): void => {
      navigate(executeDefinition.POST, {
        data: { taskId: task.id },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    },
    [navigate],
  );

  const handleClearFilters = useCallback((): void => {
    if (form) {
      form.setValue("search", "", {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      });
    }
    patchForm({
      priority: [],
      category: [],
      hidden: CronTaskHiddenFilter.ALL,
    });
  }, [form, patchForm]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <WidgetShell layout="page" className="@container min-w-0 gap-0">
      <WidgetHeader
        size="page"
        title={t("widget.title")}
        backButton={<NavigateButtonWidget field={children.backButton} />}
        titleAccessory={
          <Span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full flex-shrink-0">
            {totalTasks}
          </Span>
        }
        actions={
          <Div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 gap-1.5 text-xs"
              onClick={handleNavigateStats}
              aria-label={t("widget.header.stats")}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <Span className="hidden sm:inline">
                {t("widget.header.stats")}
              </Span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 gap-1.5 text-xs"
              onClick={handleNavigateTasks}
              aria-label={t("widget.header.tasks")}
            >
              <List className="h-3.5 w-3.5" />
              <Span className="hidden sm:inline">
                {t("widget.header.tasks")}
              </Span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 gap-1.5 text-xs"
              onClick={handleNavigateHistory}
              aria-label={t("widget.header.history")}
            >
              <History className="h-3.5 w-3.5" />
              <Span className="hidden sm:inline">
                {t("widget.header.history")}
              </Span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={handleRefresh}
              aria-label={t("widget.header.refresh")}
              title={t("widget.header.refresh")}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              className="h-8 px-2.5 gap-1.5 text-xs"
              onClick={handleCreate}
              aria-label={t("widget.header.create")}
            >
              <Plus className="h-3.5 w-3.5" />
              {t("widget.header.create")}
            </Button>
          </Div>
        }
      />

      {/* ── Bulk toolbar (shown when items are selected) ─────────────── */}
      {!hasError && selectedTasks.length > 0 && (
        <BulkToolbar
          key={JSON.stringify([...selectedIds].toSorted())}
          selectedTasks={selectedTasks}
          totalCount={tasks.length}
          allSelected={allFilteredSelected}
          isBulkLoading={bulkMutation.isPending}
          actionsDisabled={!canSelect || bulkMutation.isPending}
          onSelectAll={handleSelectAll}
          onClearSelection={handleClearSelection}
          onBulkEnable={() => executeBulkAction("enable")}
          onReviewAction={executeBulkAction}
          t={t}
        />
      )}

      {bulkMutation.error && (
        <ResultBanner
          className="my-2"
          variant="danger"
          title={bulkMutation.error.message}
        />
      )}
      {bulkMutation.data?.success && (
        <ResultBanner
          className="my-2"
          variant={bulkMutation.data.data.failed > 0 ? "warning" : "success"}
          title={t("widget.bulk.success", {
            succeeded: bulkMutation.data.data.succeeded,
            failed: bulkMutation.data.data.failed,
          })}
        >
          {bulkMutation.data.data.errors.length > 0 && (
            <Div className="flex flex-col gap-1 text-sm [overflow-wrap:anywhere]">
              {bulkMutation.data.data.errors.map(({ id, message }) => (
                <Div key={id}>
                  <Span className="font-medium">
                    {submittedNames.get(id) ?? id}
                  </Span>
                  <Span className="ml-2">{message}</Span>
                </Div>
              ))}
            </Div>
          )}
        </ResultBanner>
      )}

      {/* ── Filters row ─────────────────────────────────────────────── */}
      <Div className="flex items-center gap-2 py-2 border-b flex-wrap">
        {/* Select-all checkbox */}
        <Checkbox
          checked={allFilteredSelected}
          disabled={!canSelect || tasks.length === 0 || bulkMutation.isPending}
          aria-label={t(
            allFilteredSelected
              ? "widget.bulk.clearSelection"
              : "widget.bulk.selectAll",
          )}
          onCheckedChange={
            allFilteredSelected ? handleClearSelection : handleSelectAll
          }
        />

        {/* Search */}
        <Div className="relative min-w-0 flex-[1_1_calc(100%-2rem)] @xl:flex-[1_1_10rem]">
          <Div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
          </Div>
          <Input
            type="text"
            value={search}
            onChangeText={(val) => {
              handleClearSelection();
              form.setValue("offset", "0", { shouldDirty: true });
              form.setValue("search", val, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              });
            }}
            placeholder={t("widget.search.placeholder")}
            aria-label={t("get.fields.search.label")}
            className="pl-8 h-8 text-sm"
          />
        </Div>

        {/* Visibility filter */}
        <Select
          value={activeHiddenFilter}
          onValueChange={(v) =>
            patchForm({
              hidden: v,
            })
          }
        >
          <SelectTrigger
            className="h-8 max-w-full w-auto text-xs"
            aria-label={t("get.fields.hidden.label")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={CronTaskHiddenFilter.ALL}>
              {t("widget.filter.allTasks")}
            </SelectItem>
            <SelectItem value={CronTaskHiddenFilter.VISIBLE}>
              {t("widget.filter.visible")}
            </SelectItem>
            <SelectItem value={CronTaskHiddenFilter.HIDDEN}>
              {t("widget.filter.hiddenOnly")}
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select
          value={activePriority || "ALL"}
          onValueChange={(v) => handlePriorityChange(v === "ALL" ? "" : v)}
        >
          <SelectTrigger
            className="h-8 max-w-full w-auto text-xs"
            aria-label={t("get.fields.priority.label")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">
              {t("widget.filter.allPriorities")}
            </SelectItem>
            {CronTaskPriorityOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {t(opt.label as Parameters<typeof t>[0])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Category filter */}
        <Select<typeof TaskCategoryValue | "all">
          value={activeCategory}
          onValueChange={(v) => handleCategoryChange(v === "all" ? "" : v)}
        >
          <SelectTrigger
            className="h-8 max-w-full w-auto text-xs"
            aria-label={t("get.fields.category.label")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {t("widget.filter.allCategories")}
            </SelectItem>
            {TaskCategoryOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {t(opt.label as Parameters<typeof t>[0])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (tasks.length > 0 || hasError) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
          >
            {t("widget.empty.clearFilters")}
          </Button>
        )}
      </Div>

      {hasError && (
        <Div
          role="alert"
          className="flex flex-col items-center gap-3 px-4 py-10"
        >
          <ResultBanner variant="danger" title={t("errors.fetchQueue")} />
          <Button type="button" variant="outline" onClick={handleRefresh}>
            {t("widget.header.refresh")}
          </Button>
        </Div>
      )}

      {isLoading && <LoadingBlock message={t("widget.loading")} />}

      {/* ── Queue list ───────────────────────────────────────────────── */}
      {!hasError && !isLoading && tasks.length > 0 && (
        <Div className="mt-3 overflow-hidden rounded-lg border">
          {tasks.map((task) => (
            <QueueRow
              key={task.id}
              task={task}
              selected={selectedIds.has(task.id)}
              selectionDisabled={!canSelect || bulkMutation.isPending}
              onToggleSelect={handleToggleSelect}
              onView={handleView}
              onEdit={handleEdit}
              onHistory={handleTaskHistory}
              onRun={handleRun}
              t={t}
              locale={locale}
              logger={logger}
            />
          ))}
        </Div>
      )}

      {!hasError && !isLoading && tasks.length === 0 && (
        <EmptyBlock
          size="page"
          icon={<Clock className="h-5 w-5" />}
          title={t(
            hasFilters ? "widget.empty.noMatches" : "widget.empty.noTasks",
          )}
          message={t(
            hasFilters
              ? "widget.empty.noMatchesDesc"
              : "widget.empty.noTasksDesc",
          )}
          action={
            hasFilters
              ? {
                  label: t("widget.empty.clearFilters"),
                  onClick: handleClearFilters,
                  variant: "outline",
                }
              : {
                  label: t("widget.header.tasks"),
                  onClick: handleNavigateTasks,
                }
          }
        />
      )}
      {!hasError && !isLoading && (offset > 0 || totalTasks > pageSize) && (
        <Div className="flex flex-wrap items-center justify-between gap-2 pt-3">
          <Span className="text-sm text-muted-foreground">
            {tPagination("widget.pagination.info", {
              page: Math.floor(offset / pageSize) + 1,
              totalPages: Math.max(1, Math.ceil(totalTasks / pageSize)),
              total: totalTasks,
            })}
          </Span>
          <Div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!canSelect || offset === 0}
              onClick={() => changePage(Math.max(0, offset - pageSize))}
            >
              {tPagination("widget.pagination.prev")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!canSelect || offset + pageSize >= totalTasks}
              onClick={() => changePage(offset + pageSize)}
            >
              {tPagination("widget.pagination.next")}
            </Button>
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
