"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SlotPortal } from "next-vibe/ui/components/slot-portal";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { type JSX, useContext, useRef, useState } from "react";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { formatTimestamp } from "../../../core/i18n/core/localization-utils";
import type { WidgetData } from "../../../core/utils/json";
import { EmptyListContext } from "../../../unified-ui/_shared/empty-list";
import { LandingSlotContext } from "../../../unified-ui/_shared/landing-slot";
import {
  useWidgetContext,
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetSelector,
  useWidgetUser,
} from "../../../unified-ui/_shared/use-widget-context";
import { resolveEndpoint } from "../../../unified-ui/hooks/resolve-endpoint";
import { apiClient } from "../../../unified-ui/hooks/store";
import {
  ControlPanel,
  ControlPanelActionsMenu,
} from "../../../unified-ui/templates/control-panel";
import { scopedTranslation as controlPanelTranslation } from "../../../unified-ui/templates/control-panel/i18n";
import type { SenseLink } from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import saveDefinition from "../save/definition";
import {
  dashboardAnswerSchema,
  type DashboardNotice,
  type DashboardView,
  displaysFor,
  figureHeading,
  NOTE_SOURCE,
  SENSE_PERIODS,
  type SenseBlock,
  senseBlockSchema,
  type SenseFigure,
  type SenseWidth,
  type ShownBlock,
} from "../schema";
import { BlockEditor, Choice } from "./block-editor";
import { FigurePicker } from "./figure-picker";
import { formatCovered } from "./format";
import { DashboardLinks } from "./links";
import { BlockResult } from "./results";

const OWN_PERIODS = "own";

/** Phones show numbers two per row and everything else in full width. */
const SPAN: Record<SenseWidth, string> = {
  3: "@3xl:col-span-3",
  4: "@3xl:col-span-4",
  6: "@3xl:col-span-6",
  8: "@3xl:col-span-8",
  12: "@3xl:col-span-12",
};

/** Blocks that share a row on a phone; a number without a partner fills it. */
function pairedOnPhone(blocks: readonly ShownBlock[]): Set<string> {
  const paired = new Set<string>();
  let waiting: string | undefined;
  for (const { id, display, width } of blocks) {
    if (display !== "tile" || width === 12) {
      waiting = undefined;
    } else if (waiting) {
      paired.add(waiting).add(id);
      waiting = undefined;
    } else {
      waiting = id;
    }
  }
  return paired;
}

/** Alerts take up space only when they have something to show. */
function isSilent({ display, result, alert, text }: ShownBlock): boolean {
  return (
    (display === "note" && !text) ||
    (display === "alert" &&
      ((result?.kind === "scalar" && !alert) ||
        (result?.kind === "status" &&
          result.items.every(({ state }) => state === "ok"))))
  );
}

/** No rows, or a zero: nothing an empty list has not said already. */
export function hasNothing({ result, problem }: ShownBlock): boolean {
  switch (result?.kind) {
    case "scalar":
      return !Number(result.current.value) && !result.more?.length;
    case "goal":
      return result.current === 0;
    case "groups":
    case "records":
      return result.rows.every(({ cells }) =>
        result.columns.every(
          ({ id, type, unit }) =>
            !(type === "number" || type === "decimal" || unit) ||
            !Number(cells[id]),
        ),
      );
    case "series":
      return result.lines.every(({ points }) =>
        points.every(({ value }) => !Number(value)),
      );
    default:
      return !result && !problem;
  }
}

/** Numbers that share a row with a taller block keep their own height. */
export function besideTaller(blocks: readonly ShownBlock[]): Set<string> {
  const short = new Set<string>();
  let row: ShownBlock[] = [];
  let used = 0;
  const close = (): void => {
    if (row.some(({ display }) => display !== "tile")) {
      for (const { id, display } of row) {
        if (display === "tile") {
          short.add(id);
        }
      }
    }
    row = [];
    used = 0;
  };
  for (const block of blocks) {
    if (used + block.width > 12) {
      close();
    }
    row.push(block);
    used += block.width;
  }
  close();
  return short;
}

/** Only what is stored: results and headings come back from the server. */
function storedBlock(block: ShownBlock): SenseBlock {
  return senseBlockSchema.parse(block);
}

/** The id of a new record in the answer of its create form. */
function createdId(
  answer: WidgetData,
  [first = "", second]: readonly string[],
): string | undefined {
  if (second === undefined) {
    return z.object({ [first]: z.string() }).safeParse(answer).data?.[first];
  }
  return z
    .object({ [first]: z.object({ [second]: z.string() }) })
    .safeParse(answer).data?.[first]?.[second];
}

function readView(answer: WidgetData | undefined): DashboardView | undefined {
  return dashboardAnswerSchema.safeParse(answer).data?.view;
}

/** The screen of every dashboard endpoint: shows its blocks and changes them. */
export function SenseDashboardWidget({
  header,
  filters,
  inline = false,
  controls = true,
  compactActions = false,
  compactSecondaryActions = 1,
  onOpenLink,
  onReload,
  visibleBlock,
  footer,
}: {
  /** What the figures are about, above them on every surface. */
  header?: JSX.Element;
  filters?: JSX.Element;
  /** Keep the enclosing tool’s heading and actions. */
  inline?: boolean;
  /** Leave controls to the containing workflow while keeping figure links. */
  controls?: boolean;
  compactActions?: boolean;
  /** Leading actions to show beside the last action in the compact panel. */
  compactSecondaryActions?: number;
  onOpenLink?: (link: SenseLink) => boolean;
  /** Refresh results when a dashboard has no read mutation. */
  onReload?: () => void | Promise<void>;
  /**
   * Which shipped blocks show now. A layout somebody chose, for themselves or
   * the company, always shows all of its blocks.
   */
  visibleBlock?: (block: ShownBlock) => boolean;
  footer?: JSX.Element;
} = {}): JSX.Element {
  const { endpoint, t: translate } = useWidgetContext();
  const view = useWidgetSelector<CreateApiEndpointAny>()(readView);
  const response = useWidgetResponse();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const embedded = useWidgetResponseOnly() === true && interactive;
  const below = useContext(LandingSlotContext);
  const emptyList = useContext(EmptyListContext);
  const read = useWidgetEndpointMutations()?.read;
  const reload =
    onReload ??
    (read
      ? async (): Promise<void> => {
          await read.refetch();
        }
      : undefined);
  const navigate = useOpenLink();
  const open = (link: SenseLink): void => {
    if (!onOpenLink?.(link)) {
      navigate(link);
    }
  };
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const available =
    view?.blocks.filter(
      (block) =>
        !isSilent(block) &&
        (view.origin !== "default" || (visibleBlock?.(block) ?? true)),
    ) ?? [];
  const hasMore = interactive && available.some(({ more }) => more);
  const shown =
    hasMore && !expanded ? available.filter(({ more }) => !more) : available;
  // A start page on a phone keeps the numbers a dashboard opens with above its
  // links; the rest follows below them.
  const firstOther = shown.findIndex(({ display }) => display !== "tile");
  const lead = firstOther > 0 ? shown.slice(0, firstOther) : shown.slice(0, 1);
  const layout = inline || embedded ? "compact" : "page";
  if (response?.success === false) {
    const retry = controlPanelTranslation.scopedT(locale).t("retry");
    return (
      <WidgetShell
        layout={layout}
        padding={inline || embedded ? "none" : "md"}
        scroll={!inline}
      >
        <EmptyBlock
          title={translate(endpoint.title)}
          message={response.message}
          action={
            interactive && reload
              ? { label: retry, onClick: () => void reload() }
              : undefined
          }
        />
        {interactive && !embedded && filters}
      </WidgetShell>
    );
  }
  if (!view) {
    return <LoadingBlock />;
  }
  if (emptyList && !editing && !view.notice && view.blocks.every(hasNothing)) {
    return <></>;
  }
  const customize = inline &&
    !view.fixed &&
    controls &&
    interactive &&
    !embedded &&
    !view.notice && (
      <Button
        type="button"
        size="sm"
        variant={editing ? "secondary" : "outline"}
        className="ms-auto shrink-0"
        onClick={() => setEditing(!editing)}
      >
        {editing ? t("edit.done") : t("edit.start")}
      </Button>
    );
  const lastAction = view.actions.at(-1);
  const secondaryActions = view.actions.slice(0, -1);
  const pinnedActions = secondaryActions.slice(0, compactSecondaryActions);
  const overflowActions = secondaryActions.slice(compactSecondaryActions);
  const canOpen = interactive ? open : undefined;
  const grid = { period: view.period, locale, onOpen: canOpen };
  return (
    <WidgetShell
      layout={layout}
      padding={inline || embedded ? "none" : "md"}
      scroll={!inline}
    >
      {!inline && !embedded && (
        <ControlPanel
          locale={locale}
          title={view.title}
          caption={
            <>
              <P>{translate(endpoint.description)}</P>
              {view.readAt && (
                <P>
                  {t("view.readAt", {
                    time: formatTimestamp(view.readAt, locale),
                  })}
                </P>
              )}
            </>
          }
          actions={
            interactive &&
            !view.notice &&
            (compactActions ? (
              <Div className="flex flex-wrap items-center gap-2">
                <ControlPanelActionsMenu
                  locale={locale}
                  actions={[
                    ...(view.fixed
                      ? []
                      : [
                          {
                            id: "customize",
                            label: editing ? t("edit.done") : t("edit.start"),
                            run: (): void => setEditing(!editing),
                          },
                        ]),
                    ...overflowActions.map((link) => ({
                      id: link.tool,
                      label: link.label ?? link.tool,
                      run: () => open(link),
                    })),
                  ]}
                />
                {[...new Set([...pinnedActions, lastAction])].flatMap((link) =>
                  link
                    ? [
                        <Button
                          key={link.tool}
                          type="button"
                          size="sm"
                          variant={link === lastAction ? "default" : "outline"}
                          onClick={() => open(link)}
                        >
                          {link.label}
                        </Button>,
                      ]
                    : [],
                )}
              </Div>
            ) : (
              <Div className="flex flex-wrap items-center gap-2">
                {!view.fixed && (
                  <Button
                    type="button"
                    size="sm"
                    variant={editing ? "secondary" : "outline"}
                    onClick={() => setEditing(!editing)}
                  >
                    {editing ? t("edit.done") : t("edit.start")}
                  </Button>
                )}
                {view.actions.map((link, index) => (
                  <Button
                    key={link.tool}
                    type="button"
                    size="sm"
                    variant={
                      index === view.actions.length - 1 ? "default" : "outline"
                    }
                    onClick={() => open(link)}
                  >
                    {link.label}
                  </Button>
                ))}
              </Div>
            ))
          }
        />
      )}
      {customize && filters && <Div className="flex">{customize}</Div>}
      {view.notice ? (
        <Notice notice={view.notice} onOpen={canOpen} />
      ) : (
        <>
          {header}
          {controls &&
            interactive &&
            !embedded &&
            (filters ?? (
              <Div className="flex min-w-0 items-end gap-2">
                <DashboardPeriodChoice view={view} />
                {customize}
              </Div>
            ))}
          {editing ? (
            <EditableBlocks view={view} endpoint={endpoint} reload={reload} />
          ) : view.blocks.length === 0 ? (
            <EmptyBlock
              title={t("view.noBlocks")}
              message={t("view.noBlocksHint")}
              action={
                embedded && controls && !view.fixed
                  ? { label: t("edit.start"), onClick: () => setEditing(true) }
                  : undefined
              }
            />
          ) : (
            <>
              <BlockGrid {...grid} blocks={below ? lead : shown} />
              {below && (
                <SlotPortal target={below}>
                  <BlockGrid {...grid} blocks={shown.slice(lead.length)} />
                </SlotPortal>
              )}
              {hasMore && (
                <Div className="flex justify-center">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                  >
                    {t(expanded ? "view.less" : "view.more")}
                  </Button>
                </Div>
              )}
            </>
          )}
        </>
      )}
      {controls &&
        interactive &&
        !embedded &&
        (!view.notice || view.companyId) && (
          <DashboardLinks links={view.links} onOpen={open} />
        )}
      {footer}
    </WidgetShell>
  );
}

export function BlockGrid({
  blocks,
  period,
  locale,
  onOpen,
}: {
  blocks: readonly ShownBlock[];
  period: DashboardView["period"];
  locale: CountryLanguage;
  onOpen?: (link: SenseLink) => void;
}): JSX.Element {
  const paired = pairedOnPhone(blocks);
  const short = besideTaller(blocks);
  return (
    <Div className="grid min-w-0 grid-cols-12 gap-3">
      {blocks.map((block) => (
        <Div
          key={block.id}
          data-sense-block={block.id}
          className={`min-w-0 ${paired.has(block.id) ? "col-span-6" : "col-span-12"} ${SPAN[block.width]} ${short.has(block.id) ? "self-start" : ""}`}
        >
          <BlockResult
            block={block}
            period={period}
            locale={locale}
            onOpen={onOpen}
          />
        </Div>
      ))}
    </Div>
  );
}

function Notice({
  notice: { title, message, action },
  onOpen,
}: {
  notice: DashboardNotice;
  onOpen?: (link: SenseLink) => void;
}): JSX.Element {
  return (
    <EmptyBlock
      title={title}
      message={message}
      action={
        action?.label && onOpen
          ? { label: action.label, onClick: () => onOpen(action) }
          : undefined
      }
    />
  );
}

export function useOpenLink(): (link: SenseLink) => void {
  const { push } = useWidgetNavigation();
  return ({ tool, data, urlPathParams, created, overlay }) => {
    void Promise.all([
      resolveEndpoint(tool),
      created ? resolveEndpoint(created.tool) : null,
    ]).then(([endpoint, record]) => {
      if (endpoint) {
        push(endpoint, {
          data,
          urlPathParams,
          renderInModal: overlay,
          replaceOnSuccess:
            created && record
              ? {
                  endpoint: record,
                  getUrlPathParams: (
                    answer: WidgetData,
                  ): Record<string, string> | undefined => {
                    const id = createdId(answer, created.idPath);
                    return id ? { [created.param]: id } : undefined;
                  },
                }
              : undefined,
        });
      }
      return undefined;
    });
  };
}

/** The period of a dashboard. Unchosen, it names the days the figures cover. */
export function DashboardPeriodChoice({
  view,
}: {
  view: DashboardView;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<CreateApiEndpointAny>();
  const submit = useWidgetOnSubmit();
  if (!form || !view.blocks.some(({ result }) => result?.range)) {
    return null;
  }
  const covered = new Set(
    view.blocks.flatMap(({ result }) =>
      result?.range
        ? [formatCovered(result.range, view.period ?? "this-month", locale)]
        : [],
    ),
  );
  const [days] = covered;
  const figures = view.blocks.filter(({ display }) => display !== "note");
  const firstPeriod = figures[0]?.period;
  const commonPeriod = figures.every(({ period }) => period === firstPeriod)
    ? firstPeriod
    : undefined;
  return (
    <Div className="min-w-0 flex-1 @md:w-64 @md:flex-none">
      <Choice
        label={t("view.period")}
        value={view.period ?? commonPeriod ?? OWN_PERIODS}
        options={[
          {
            value: OWN_PERIODS,
            label:
              !view.period && covered.size === 1 && days
                ? days
                : t("view.periodOwn"),
          },
          ...SENSE_PERIODS.map((period) => ({
            value: period,
            label: t(`view.periods.${period}`),
          })),
        ]}
        onSelect={(period) => {
          form.setValue("period", period === OWN_PERIODS ? undefined : period, {
            shouldDirty: true,
          });
          // Days a link brought along would win over the choice.
          form.setValue("range", undefined, { shouldDirty: true });
          submit?.();
        }}
      />
    </Div>
  );
}

/** A layout before a change, and whether it was the viewer's own. */
interface LayoutStep {
  blocks: ShownBlock[];
  own: boolean;
}

/** Every change is stored at once; undo and reset lead back. */
function EditableBlocks({
  view,
  endpoint,
  reload,
}: {
  view: DashboardView;
  endpoint: CreateApiEndpointAny;
  reload?: () => void | Promise<void>;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const [draft, setDraft] = useState<LayoutStep>();
  const [history, setHistory] = useState<LayoutStep[]>([]);
  const [message, setMessage] = useState<string>();
  const [figures, setFigures] = useState<SenseFigure[]>();
  const [picking, setPicking] = useState(false);
  const [dragged, setDragged] = useState<string>();
  // Saves run one after the other; only the last one reads the result.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const waiting = useRef(0);
  const current: LayoutStep = draft ?? {
    blocks: view.blocks,
    own: view.origin === "own",
  };
  const { blocks } = current;

  const save = async (
    next: SenseBlock[] | null,
    forCompany = false,
  ): Promise<void> => {
    const result = await apiClient.mutate(
      saveDefinition.PUT,
      logger,
      user,
      {
        dashboard: view.dashboard,
        companyId: view.companyId ?? undefined,
        forCompany,
        blocks: next,
      },
      undefined,
      locale,
    );
    setMessage(
      result.success
        ? forCompany && next
          ? t("edit.shared")
          : undefined
        : result.message,
    );
    waiting.current -= 1;
    if (waiting.current === 0) {
      await reload?.();
      if (waiting.current === 0) {
        setDraft(undefined);
      }
    }
  };
  const store = (next: SenseBlock[] | null, forCompany = false): void => {
    waiting.current += 1;
    const before = queue.current;
    queue.current = (async (): Promise<void> => {
      await before;
      await save(next, forCompany);
    })();
  };
  const change = (next: ShownBlock[]): void => {
    setHistory([...history, current]);
    setDraft({ blocks: next, own: true });
    store(next.map(storedBlock));
  };
  const move = (from: number, to: number): void => {
    const next = [...blocks];
    const [block] = next.splice(from, 1);
    if (block && to >= 0) {
      next.splice(to, 0, block);
      change(next);
    }
  };
  const loadFigures = async (): Promise<void> => {
    if (figures) {
      return;
    }
    const answer = await apiClient.fetch(
      endpoint,
      logger,
      user,
      {
        editing: true,
        ...(view.companyId ? { companyId: view.companyId } : {}),
      },
      undefined,
      locale,
    );
    const parsed = dashboardAnswerSchema.safeParse(
      answer.success ? answer.data : undefined,
    );
    setFigures(parsed.data?.view.figures ?? []);
  };
  const add = (figure: SenseFigure): void => {
    const [display = "table"] = displaysFor(figure.shape);
    setPicking(false);
    change([
      ...blocks,
      {
        id: crypto.randomUUID(),
        source: { tool: figure.tool, figure: figure.figure },
        display,
        width: display === "tile" ? 3 : 6,
        heading: figureHeading(figure),
        result: null,
      },
    ]);
  };
  const origin = {
    own: t("edit.ownLayout"),
    company: t("edit.companyLayout"),
    default: t("edit.defaultLayout"),
  }[view.origin];

  return (
    <Div className="flex min-w-0 flex-col gap-3">
      <Div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border bg-card p-2">
        <Button
          type="button"
          size="sm"
          onClick={() => {
            setPicking(true);
            void loadFigures();
          }}
        >
          {t("edit.add")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            change([
              ...blocks,
              {
                id: crypto.randomUUID(),
                source: NOTE_SOURCE,
                display: "note",
                width: 12,
                heading: t("edit.displays.note"),
                result: null,
              },
            ])
          }
        >
          {t("edit.addNote")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={history.length === 0}
          onClick={() => {
            const previous = history.at(-1);
            if (previous) {
              setHistory(history.slice(0, -1));
              setDraft(previous);
              store(previous.own ? previous.blocks.map(storedBlock) : null);
            }
          }}
        >
          {t("edit.undo")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          title={t("edit.resetHint")}
          disabled={view.origin !== "own"}
          onClick={() => {
            setHistory([...history, current]);
            store(null);
          }}
        >
          {t("edit.reset")}
        </Button>
        {view.canShare && view.origin === "company" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setHistory([]);
              store(null, true);
            }}
          >
            {t("edit.resetCompany")}
          </Button>
        )}
        {view.canShare && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={view.origin !== "own"}
            onClick={() => {
              setHistory([]);
              store(blocks.map(storedBlock), true);
            }}
          >
            {t("edit.share")}
          </Button>
        )}
        <P aria-live="polite" className="text-xs text-muted-foreground">
          {message ?? origin}
        </P>
      </Div>
      {picking && (
        <FigurePicker
          figures={figures}
          locale={locale}
          onPick={add}
          onClose={() => setPicking(false)}
        />
      )}
      <Div
        aria-busy={draft !== undefined}
        className="grid min-w-0 grid-cols-12 gap-3"
      >
        {blocks.map((block, index) => (
          <Div
            key={block.id}
            className={`col-span-12 min-w-0 ${SPAN[block.width]}`}
          >
            <BlockEditor
              block={block}
              locale={locale}
              first={index === 0}
              last={index === blocks.length - 1}
              figures={figures}
              onNeedFigures={() => void loadFigures()}
              onChange={(patch) =>
                change(
                  blocks.map((item) =>
                    item.id === block.id ? { ...item, ...patch } : item,
                  ),
                )
              }
              onMove={(by) => move(index, index + by)}
              onRemove={() =>
                change(blocks.filter(({ id }) => id !== block.id))
              }
              onDragStart={() => setDragged(block.id)}
              onDropHere={() => {
                const from = blocks.findIndex(({ id }) => id === dragged);
                setDragged(undefined);
                if (from >= 0 && from !== index) {
                  move(from, index);
                }
              }}
            >
              {draft &&
              !block.result &&
              !view.blocks.some(({ id }) => id === block.id) ? (
                <LoadingBlock announce size="sm" />
              ) : isSilent(block) ? (
                <P className="px-2 text-xs text-muted-foreground">
                  {t("view.empty")}
                </P>
              ) : (
                <BlockResult
                  block={block}
                  period={view.period}
                  locale={locale}
                />
              )}
            </BlockEditor>
          </Div>
        ))}
      </Div>
    </Div>
  );
}
