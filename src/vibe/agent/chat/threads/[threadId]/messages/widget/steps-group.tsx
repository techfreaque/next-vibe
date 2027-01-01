"use client";

/**
 * One compact row per run of thinking + tool calls ("Used 3 tools in 14s"),
 * expandable into an ordered timeline. While the AI works the row shows the
 * current step live on one line and stays folded unless the user opens it.
 * Used by the Compact (beta) details display only.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { definitionLoader } from "next-vibe/core/definition/loader";
import { mergeResultSummaries } from "next-vibe/core/definition/result-summary";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { AWAIT_TASK_ALIAS } from "next-vibe/execute-tool/await-task/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Wrench } from "next-vibe/ui/components/icons/Wrench";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { scopedTranslation as hooksTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { readResourceRecord } from "next-vibe/unified-ui/templates/collection/projection";
import { type JSX, memo, type ReactNode, useEffect, useState } from "react";

import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import type { ChatMessage, ToolCall } from "../../../../db";
import type { CollapseStateStore } from "../hooks/use-collapse-state";
import { scopedTranslation } from "../i18n";
import {
  getLiveStep,
  isToolFailed,
  isToolRunning,
  splitDuration,
  summarizeSteps,
  type TurnSegment,
  type TurnStep,
} from "./details-display";
import {
  hasToolAnswer,
  type InnerCall,
  isStillBeingMade,
  isToolDeclined,
  isToolStopped,
  mediaStopNote,
  resolveInnerCall,
  unwrapDirectToolResult,
} from "./tool-call-result";
import { ToolDisplay } from "./tool-display";
import { useElapsed } from "./use-elapsed";

type StepsSegment = Extract<TurnSegment<ChatMessage>, { kind: "steps" }>;

// ============================================================================
// Tool titles for the live status line
// ============================================================================

function humanizeToolName(name: string): string {
  const spaced = name.replaceAll(/[-_]+/g, " ").trim();
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : name;
}

const toolAliases = new Map<string, string>(Object.entries(pathToAliasMap));

/** The tool's own name, without the instance it ran on. */
function toolIdentifier(name: string): string {
  const own = name.includes("__") ? name.slice(name.indexOf("__") + 2) : name;
  return toolAliases.get(own) ?? own;
}

/** What a wrapper (execute-tool, await-task) ran; undefined for other tools. */
function getInnerCall(toolCall: ToolCall): InnerCall | undefined {
  const outer = toolIdentifier(toolCall.toolName);
  return resolveInnerCall(toolCall, {
    isExecuteTool: outer === EXECUTE_TOOL_ALIAS,
    isAwaitTaskOuter: outer === AWAIT_TASK_ALIAS,
  });
}

function getEffectiveToolName(toolCall: ToolCall): string {
  return toolIdentifier(getInnerCall(toolCall)?.name ?? toolCall.toolName);
}

/** Localized tool title from its definition, humanized name until it loads. */
function useToolTitle(
  toolCall: ToolCall | null,
  locale: CountryLanguage,
  user: JwtPayloadType,
  logger: EndpointLogger,
  platform: Platform,
): string {
  const name = toolCall ? getEffectiveToolName(toolCall) : "";
  const [loaded, setLoaded] = useState<{ name: string; title: string }>();

  useEffect(() => {
    if (!name) {
      return undefined;
    }
    const request = { cancelled: false };
    void definitionLoader
      .load({ identifier: name, platform, user, logger, locale })
      .then((result) => {
        if (request.cancelled || !result.success || !result.data.title) {
          return undefined;
        }
        const title = result.data.scopedTranslation
          .scopedT(locale)
          .t(result.data.title);
        setLoaded({ name, title });
        return undefined;
      });
    return (): void => {
      request.cancelled = true;
    };
  }, [name, platform, user, logger, locale]);

  if (!name) {
    return "";
  }
  return loaded?.name === name ? loaded.title : humanizeToolName(name);
}

// ============================================================================
// Summary label
// ============================================================================

/**
 * What the finished calls of a run did, added up from what each tool's own
 * definition counts. Empty until the definitions are there, and for tools that
 * count nothing: the row then says how many tools ran.
 */
function useResultSummary(
  steps: readonly TurnStep<ChatMessage>[],
  finished: boolean,
  locale: CountryLanguage,
  user: JwtPayloadType,
  logger: EndpointLogger,
  platform: Platform,
): string {
  const [definitions, setDefinitions] = useState<
    ReadonlyMap<string, CreateApiEndpointAny>
  >(() => new Map());
  const calls = finished
    ? steps.flatMap((step) =>
        step.kind === "tool" &&
        !isToolFailed(step.toolCall) &&
        !isToolDeclined(step.toolCall) &&
        !isToolStopped(step.toolCall) &&
        !isToolRunning(step.toolCall)
          ? [step.toolCall]
          : [],
      )
    : [];
  const names = [...new Set(calls.map(getEffectiveToolName))]
    .filter((name) => !definitions.has(name))
    .toSorted()
    .join("\n");

  useEffect(() => {
    if (!names) {
      return undefined;
    }
    const request = { cancelled: false };
    void Promise.all(
      names.split("\n").map(async (name) => {
        const result = await definitionLoader.load({
          identifier: name,
          platform,
          user,
          logger,
          locale,
        });
        return result.success ? ([[name, result.data]] as const) : [];
      }),
    ).then((loaded) => {
      const found = loaded.flat();
      if (!request.cancelled && found.length > 0) {
        setDefinitions((known) => new Map([...known, ...found]));
      }
      return undefined;
    });
    return (): void => {
      request.cancelled = true;
    };
  }, [names, platform, user, logger, locale]);

  const { t } = scopedTranslation.scopedT(locale);
  const plural = new Intl.PluralRules(getLanguageFromLocale(locale));
  return mergeResultSummaries(
    calls.filter(hasToolAnswer).map((toolCall) => {
      const definition = definitions.get(getEffectiveToolName(toolCall));
      const inner = getInnerCall(toolCall);
      const response = inner
        ? inner.response
        : unwrapDirectToolResult(toolCall.result, definition, {
            isExecuteTool: false,
            isAwaitTaskOuter: false,
          });
      return response
        ? definition?.resultSummary?.({
            request: inner ? inner.request : readResourceRecord(toolCall.args),
            response,
          })
        : undefined;
    }),
  )
    .map(({ kind, count }) =>
      t(`widget.steps.results.${kind}.${pluralForm(plural.select(count))}`, {
        count,
      }),
    )
    .join(", ");
}

/** Whole numbers need three forms: Polish and Slovak have "few". */
function pluralForm(rule: Intl.LDMLPluralRule): "one" | "few" | "other" {
  return rule === "one" || rule === "few" ? rule : "other";
}

function useDurationLabel(locale: CountryLanguage): (ms: number) => string {
  const { t } = scopedTranslation.scopedT(locale);
  return (ms: number): string => {
    const { minutes, seconds } = splitDuration(ms);
    return minutes > 0
      ? t("widget.steps.durationMinutes", { minutes, seconds })
      : t("widget.steps.durationSeconds", { seconds });
  };
}

// ============================================================================
// Timeline
// ============================================================================

function TimelineItem({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="relative min-w-0">
      <Div className="absolute -left-[27px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
        {icon}
      </Div>
      {children}
    </Div>
  );
}

interface TimelineProps {
  steps: TurnStep<ChatMessage>[];
  active: boolean;
  cutOff: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platformOverride: Platform | null;
  collapseState: CollapseStateStore | null;
}

function Timeline({
  steps,
  active,
  cutOff,
  locale,
  user,
  logger,
  platformOverride,
  collapseState,
}: TimelineProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="ml-[9px] mt-1 flex flex-col gap-3 border-l border-border pb-1 pl-[17px]">
      {steps.map((step) => {
        if (step.kind === "thinking") {
          return (
            <TimelineItem key={step.key} icon={<Brain className="h-3 w-3" />}>
              <Div className="min-w-0 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                {step.text || t("widget.steps.thinking")}
              </Div>
            </TimelineItem>
          );
        }
        if (step.kind === "narration") {
          return (
            <TimelineItem
              key={step.key}
              icon={<MessageSquare className="h-3 w-3" />}
            >
              <Div className="whitespace-pre-wrap break-words text-sm leading-6 text-foreground/80">
                {step.text}
              </Div>
            </TimelineItem>
          );
        }
        return (
          <TimelineItem
            key={step.key}
            icon={
              <Wrench
                className={cn(
                  "h-3 w-3",
                  isToolFailed(step.toolCall) && "text-destructive",
                )}
              />
            }
          >
            <Div className="[&>div]:mb-0">
              <ToolDisplay
                toolCall={step.toolCall}
                locale={locale}
                user={user}
                platformOverride={platformOverride ?? undefined}
                threadId={step.message.threadId}
                messageId={step.message.id}
                collapseState={collapseState ?? undefined}
                logger={logger}
              />
            </Div>
          </TimelineItem>
        );
      })}
      {!active && !cutOff && (
        <TimelineItem icon={<Check className="h-3 w-3" />}>
          <Span className="text-sm leading-6 text-muted-foreground">
            {t("widget.steps.done")}
          </Span>
        </TimelineItem>
      )}
    </Div>
  );
}

// ============================================================================
// Steps group
// ============================================================================

interface StepsGroupProps {
  segment: StepsSegment;
  /** This is the turn's newest run and a step in it is still working. */
  active: boolean;
  /** An error follows these steps: they ended, but nothing is done. */
  cutOff: boolean;
  /** The turn is streaming right now: the elapsed timer ticks. */
  streaming: boolean;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platformOverride: Platform | null;
  collapseState: CollapseStateStore | null;
}

export const StepsGroup = memo(function StepsGroup({
  segment,
  active,
  cutOff,
  streaming,
  locale,
  user,
  logger,
  platformOverride,
  collapseState,
}: StepsGroupProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: hooksT } = hooksTranslation.scopedT(locale);
  const formatDuration = useDurationLabel(locale);

  const collapseKey = {
    messageId: segment.anchorId,
    sectionType: "steps" as const,
    sectionIndex: 0,
  };
  // Folded until the user opens it, also while the AI works.
  const autoCollapsed = true;
  const [localCollapsed, setLocalCollapsed] = useState(autoCollapsed);
  const collapsed = collapseState
    ? collapseState.isCollapsed(collapseKey, autoCollapsed)
    : localCollapsed;
  const toggle = (): void => {
    if (collapseState) {
      collapseState.toggleCollapse(collapseKey, collapsed);
    } else {
      setLocalCollapsed(!collapsed);
    }
  };

  const summary = summarizeSteps(segment.steps);
  const live = getLiveStep(segment.steps);
  const calls = segment.steps.flatMap((step) =>
    step.kind === "tool" ? [step.toolCall] : [],
  );
  // Its turn is over, its file is still coming: the row says so unopened.
  const comingCall = active ? undefined : calls.find(isStillBeingMade);
  const stopNotes = new Set(
    active
      ? []
      : calls.flatMap(
          (call) => mediaStopNote(call, getEffectiveToolName(call)) ?? [],
        ),
  );
  const liveTool =
    active && live.kind === "tool" ? live.toolCall : (comingCall ?? null);
  const toolTitle = useToolTitle(
    liveTool,
    locale,
    user,
    logger,
    platformOverride ?? Platform.NEXT_PAGE,
  );
  const results = useResultSummary(
    segment.steps,
    !active,
    locale,
    user,
    logger,
    platformOverride ?? Platform.NEXT_PAGE,
  );
  const firstMessage = segment.steps[0]?.message;
  // Only a live stream ticks: a tool left running by an interrupted turn
  // keeps its spinner but must not count up forever.
  const ticking = active && streaming;
  const elapsedMs = useElapsed(firstMessage?.createdAt ?? null, ticking);

  let label: string;
  let detail = "";
  if (active) {
    if (live.kind === "tool") {
      label = live.running
        ? t("widget.steps.runningTool", { tool: toolTitle })
        : t("widget.steps.working");
    } else if (live.kind === "thinking") {
      label = t("widget.steps.thinking");
      detail = live.snippet;
    } else if (live.kind === "narration") {
      label = t("widget.steps.working");
      detail = live.snippet;
    } else {
      label = t("widget.steps.working");
    }
  } else if (comingCall) {
    label = toolTitle;
    detail = hooksT("widgets.toolCall.status.stillBeingMade");
  } else if (summary.toolCount > 0) {
    label =
      segment.durationMs === null
        ? t(
            summary.toolCount === 1
              ? "widget.steps.usedTools_one"
              : "widget.steps.usedTools_other",
            { count: summary.toolCount },
          )
        : t(
            summary.toolCount === 1
              ? "widget.steps.usedToolsIn_one"
              : "widget.steps.usedToolsIn_other",
            {
              count: summary.toolCount,
              duration: formatDuration(segment.durationMs),
            },
          );
  } else {
    label =
      segment.durationMs === null
        ? t("widget.steps.thoughtProcess")
        : t("widget.steps.thoughtFor", {
            duration: formatDuration(segment.durationMs),
          });
  }

  // What was done comes first, how many tools it took follows.
  if (results && !comingCall) {
    detail = label;
    label = results;
  }

  const LeadIcon = summary.toolCount > 0 ? Wrench : Brain;

  return (
    <Div>
      <Button
        type="button"
        variant="ghost"
        size="unset"
        onClick={toggle}
        aria-expanded={!collapsed}
        aria-label={collapsed ? t("widget.steps.show") : t("widget.steps.hide")}
        data-testid="steps-summary"
        className={cn(
          "group/steps -ml-1 flex h-auto min-h-8 max-w-full items-center justify-start gap-2 rounded-md px-1 py-1",
          "text-left text-sm font-normal text-muted-foreground hover:bg-transparent hover:text-foreground",
        )}
      >
        {active || comingCall ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        ) : (
          <LeadIcon className="h-4 w-4 shrink-0" />
        )}
        <Span
          className={cn(
            "font-medium",
            results ? "min-w-0" : "shrink-0",
            active && "animate-pulse text-foreground/80",
          )}
        >
          {label}
        </Span>
        {detail ? (
          <Span
            className={cn(
              "text-muted-foreground/80",
              results ? "shrink-0" : "min-w-0 truncate",
            )}
          >
            {detail}
          </Span>
        ) : null}
        {!active && summary.failedToolCount > 0 ? (
          <Span className="flex shrink-0 items-center gap-2 text-destructive">
            <Span className="h-1 w-1 rounded-full bg-muted-foreground/50" />
            {t(
              summary.failedToolCount === 1
                ? "widget.steps.failed_one"
                : "widget.steps.failed_other",
              { count: summary.failedToolCount },
            )}
          </Span>
        ) : null}
        {!active && summary.declinedToolCount > 0 ? (
          <Span className="flex shrink-0 items-center gap-2">
            <Span className="h-1 w-1 rounded-full bg-muted-foreground/50" />
            {t(
              summary.declinedToolCount === 1
                ? "widget.steps.declined_one"
                : "widget.steps.declined_other",
              { count: summary.declinedToolCount },
            )}
          </Span>
        ) : null}
        {!active && summary.stoppedToolCount > 0 ? (
          <Span className="flex shrink-0 items-center gap-2">
            <Span className="h-1 w-1 rounded-full bg-muted-foreground/50" />
            {t(
              summary.stoppedToolCount === 1
                ? "widget.steps.stopped_one"
                : "widget.steps.stopped_other",
              { count: summary.stoppedToolCount },
            )}
          </Span>
        ) : null}
        {ticking && elapsedMs >= 1000 ? (
          <Span className="shrink-0 text-xs tabular-nums text-muted-foreground/70">
            {formatDuration(elapsedMs)}
          </Span>
        ) : null}
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 opacity-60 transition-transform duration-200 group-hover/steps:opacity-100",
            !collapsed && "rotate-90",
          )}
        />
      </Button>
      {collapsed &&
        [...stopNotes].map((note) => (
          <Div key={note} className="pb-1 pl-6 text-xs text-muted-foreground">
            {hooksT(`widgets.toolCall.messages.${note}`)}
          </Div>
        ))}
      {!collapsed && (
        <Timeline
          steps={segment.steps}
          active={active}
          cutOff={cutOff}
          locale={locale}
          user={user}
          logger={logger}
          platformOverride={platformOverride}
          collapseState={collapseState}
        />
      )}
    </Div>
  );
});
