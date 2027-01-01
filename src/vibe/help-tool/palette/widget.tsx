"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div, type DivKeyboardEvent } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { History } from "next-vibe/ui/components/icons/History";
import { Key } from "next-vibe/ui/components/icons/Key";
import { Library } from "next-vibe/ui/components/icons/Library";
import { Receipt } from "next-vibe/ui/components/icons/Receipt";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { Star } from "next-vibe/ui/components/icons/Star";
import { Terminal } from "next-vibe/ui/components/icons/Terminal";
import { User } from "next-vibe/ui/components/icons/User";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { Input, type InputKeyboardEvent } from "next-vibe/ui/components/input";
import { Li } from "next-vibe/ui/components/li";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { H3 } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { getElementById, querySelector } from "next-vibe/ui/lib/dom";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useEffect, useId, useMemo, useRef, useState } from "react";

import { ProcessorView } from "@/payment/processor/enum";

import { catalogJobs } from "../jobs";
import {
  type LibraryCatalog,
  type LibraryCatalogEntry,
  libraryPageHref,
} from "../library/schema";
import { RecordSearchRow } from "../record-search";
import { isLauncherAppHidden } from "../shell/app-visibility";
import { findToolsApp, type ToolsApp } from "../shell/apps";
import { scopedTranslation as shellTranslation } from "../shell/i18n";
import {
  ToolsScopeCaption,
  type ToolsScopeCaptionProps,
} from "../shell/scope-caption";
import { shortcutTitles } from "../shell/shortcut-model";
import { scopedTranslation } from "./i18n";
import {
  formatCliHint,
  matchesTerms,
  nextResultId,
  paletteQueryForRoute,
  paletteToolDescription,
  paletteToolTitle,
  parseSearch,
  prefixes,
  rankTools,
  textRank,
} from "./model";
import {
  readRecent,
  type RecentDestination,
  recentDestinationId,
  rememberRecent,
  viewerSearchKey,
} from "./recent";
import {
  bindRecord,
  entriesByRoute,
  needsRecordPicker,
  paletteRoutes,
  paletteToolTarget,
  recordDestination,
  type RecordKind,
  type RecordMatch,
  resolveRecordPreviewActions,
  resolveRecordTargets,
  routeKey,
} from "./record-targets";
import { refundedPaymentsArgs, useRecordMatches } from "./use-record-matches";

export interface SearchPaletteProps {
  catalog: LibraryCatalog | undefined;
  locale: CountryLanguage;
  scopeCaption: Omit<ToolsScopeCaptionProps, "locale">;
  user: JwtPayloadType;
  open: boolean;
  query: string;
  onOpenChange: (open: boolean) => void;
  onQueryChange: (query: string) => void;
  onOpenTool: (route: string, args?: Record<string, string>) => void;
  /** The viewer's pinned tools: the Favorites group, first when nothing is typed. */
  pinned?: readonly LibraryCatalogEntry[];
  apps?: readonly ToolsApp[];
  hiddenApps?: Readonly<Record<string, boolean>>;
  onOpenApp?: (app: ToolsApp) => void;
}

const resultGroups = [
  "answer",
  "favorites",
  "do",
  "records",
  "tools",
  "recent",
] as const;
type ResultGroup = (typeof resultGroups)[number];
const pageFirstGroups: readonly ResultGroup[] = [
  "answer",
  "favorites",
  "tools",
  "do",
  "records",
  "recent",
];
type Group = ResultGroup | "all";

const liveStatus = { "aria-live": "polite", "aria-atomic": true } as const;
const resultIcons = {
  answer: Sparkles,
  favorites: Star,
  do: Zap,
  records: User,
  tools: Library,
  recent: History,
};
const recordIcons = {
  customer: User,
  payment: CreditCard,
  sale: Receipt,
  bill: FileText,
  invoice: FileText,
  apiKey: Key,
} satisfies Record<RecordKind, typeof User>;

const recordPlaceholders = {
  customer: "peoplePlaceholder",
  payment: "paymentPlaceholder",
  sale: "salePlaceholder",
  bill: "billPlaceholder",
  invoice: "invoicePlaceholder",
  apiKey: "apiKeyPlaceholder",
} as const satisfies Record<RecordKind, string>;

interface Selection {
  scope: string;
  query: string;
  id: string;
}

interface ActivePicker {
  scope: string;
  route: string;
  previousQuery: string;
}

interface PaletteResult {
  id: string;
  title: string;
  description?: string;
  details?: string;
  category?: string;
  entry?: LibraryCatalogEntry;
  app?: ToolsApp;
  destination?: RecentDestination;
  pickerRoute?: string;
  record?: RecordMatch;
}

type PaletteT = ReturnType<typeof scopedTranslation.scopedT>["t"];

function useDebouncedRecordQuery(query: string): string {
  const [settled, setSettled] = useState(query);
  useEffect(() => {
    if (settled === query) {
      return undefined;
    }
    const timer = setTimeout(() => setSettled(query), 120);
    return (): void => clearTimeout(timer);
  }, [query, settled]);
  return settled;
}

function resultRowId(listId: string, id: string): string {
  return `${listId}-${encodeURIComponent(id)}`;
}

export function SearchPalette(props: SearchPaletteProps): JSX.Element | null {
  const { catalog, locale, user, open, onOpenChange } = props;
  const { t } = scopedTranslation.scopedT(locale);
  const inputId = useId();
  const previousFocus = useRef<HTMLElement | null>(null);
  const [selection, setSelection] = useState<Selection>();
  const [picker, setPicker] = useState<ActivePicker>();
  const [group, setGroup] = useState<Group>("all");
  if (user.isPublic) {
    return null;
  }
  const scope = catalog && viewerSearchKey(user, catalog);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setPicker(undefined);
          setGroup("all");
        }
        onOpenChange(next);
      }}
    >
      <DialogContent
        className="top-0 h-dvh w-full max-w-[57.5rem] translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-popover p-0 text-popover-foreground lg:top-[min(8dvh,4.5rem)] lg:h-auto lg:max-h-[86dvh] lg:w-[calc(100%-2rem)] lg:rounded-xl lg:border lg:shadow-2xl [&>button:last-child]:grid [&>button:last-child]:size-8 [&>button:last-child]:place-items-center [&>button:last-child]:top-2.5"
        overlayClassName="bg-background/70 backdrop-blur-[1px]"
        onOpenAutoFocus={(event) => {
          previousFocus.current = querySelector<HTMLElement>(":focus");
          const input = getElementById(inputId);
          if (input) {
            event.preventDefault();
            input.focus();
            if (input instanceof HTMLInputElement) {
              input.setSelectionRange(input.value.length, input.value.length);
            }
          }
        }}
        onCloseAutoFocus={(event) => {
          if (previousFocus.current?.isConnected) {
            event.preventDefault();
            previousFocus.current.focus();
          }
        }}
      >
        <DialogTitle className="sr-only">{t("search")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("placeholder")}
        </DialogDescription>
        {open && catalog && scope ? (
          <PaletteContents
            {...props}
            catalog={catalog}
            user={user}
            t={t}
            scope={scope}
            inputId={inputId}
            group={group}
            setGroup={setGroup}
            selection={
              selection?.scope === scope && selection.query === props.query
                ? selection.id
                : undefined
            }
            setSelection={setSelection}
            picker={picker?.scope === scope ? picker : undefined}
            setPicker={setPicker}
          />
        ) : (
          <Div>
            <ToolsScopeCaption
              {...props.scopeCaption}
              locale={locale}
              className="border-b px-4 py-3"
            />
            <LoadingBlock announce size="sm" message={t("loading")} />
          </Div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PaletteContents({
  catalog,
  locale,
  scopeCaption,
  user,
  query,
  onQueryChange,
  onOpenTool,
  onOpenChange,
  pinned,
  apps = [],
  hiddenApps,
  onOpenApp,
  scope,
  t,
  inputId,
  selection,
  setSelection,
  picker,
  setPicker,
  group: selectedGroup,
  setGroup,
}: {
  catalog: LibraryCatalog;
  locale: CountryLanguage;
  scopeCaption: Omit<ToolsScopeCaptionProps, "locale">;
  user: JwtPrivatePayloadType;
  query: string;
  onQueryChange: SearchPaletteProps["onQueryChange"];
  onOpenTool: SearchPaletteProps["onOpenTool"];
  onOpenChange: SearchPaletteProps["onOpenChange"];
  pinned?: SearchPaletteProps["pinned"];
  apps?: SearchPaletteProps["apps"];
  hiddenApps?: SearchPaletteProps["hiddenApps"];
  onOpenApp?: SearchPaletteProps["onOpenApp"];
  scope: string;
  t: PaletteT;
  inputId: string;
  selection?: string;
  setSelection: (selection?: Selection) => void;
  picker?: ActivePicker;
  setPicker: (picker?: ActivePicker) => void;
  group: Group;
  setGroup: (group: Group) => void;
}): JSX.Element {
  const router = useRouter();
  const listId = useId();
  const keyboardHintsId = useId();
  const previewActionsId = useId();
  const restoreSelection = useRef(selection);
  const composing = useRef(false);
  useEffect((): (() => void) | undefined => {
    const input = getElementById(inputId);
    if (!input) {
      return undefined;
    }
    const focused = querySelector(":focus");
    if (focused && input.closest('[role="dialog"]')?.contains(focused)) {
      input.focus();
    }
    const startComposition = (): void => {
      composing.current = true;
    };
    const endComposition = (): void => {
      composing.current = false;
    };
    input.addEventListener("compositionstart", startComposition);
    input.addEventListener("compositionend", endComposition);
    return (): void => {
      input.removeEventListener("compositionstart", startComposition);
      input.removeEventListener("compositionend", endComposition);
    };
  }, [inputId]);
  const { t: shellT } = shellTranslation.scopedT(locale);
  const parsed = parseSearch(query);
  const group = parsed.mode === "all" ? selectedGroup : "all";
  const lookup = useDebouncedRecordQuery(parsed.text);
  const entries = useMemo(() => entriesByRoute(catalog), [catalog]);
  const targets = useMemo(() => resolveRecordTargets(catalog), [catalog]);
  const target = picker && targets.get(routeKey(picker.route));
  const terms = {
    customer: t("terms.customer"),
    refund: t("terms.refund"),
    bookBill: t("terms.bookBill"),
    users: t("terms.users"),
    credits: t("terms.credits"),
  };
  const findPeople = matchesTerms(parsed.text, terms.customer);
  const labels = new Map([
    [routeKey(paletteRoutes.refund), t("refundPayment")],
    [routeKey(paletteRoutes.saleRefund), t("refundSale")],
    [routeKey(paletteRoutes.billApproval), t("bookBill")],
  ]);
  if (findPeople) {
    labels.set(routeKey(paletteRoutes.customerSearch), t("findCustomer"));
  }
  const jobNames = new Map(
    catalogJobs(locale).map(({ id, name }) => [id, name]),
  );
  const paymentEntry = entries.get(routeKey(paletteRoutes.payments));
  const usersListEntry = entries.get(routeKey(paletteRoutes.customerSearch));
  const creditsEntry =
    entries.get(routeKey("credits-balance")) ??
    entries.get(routeKey("credits/GET"));
  const showRefunds =
    !target &&
    (group === "all" || group === "answer" || group === "records") &&
    parsed.mode === "all" &&
    matchesTerms(parsed.text, terms.refund) &&
    paymentEntry?.scope === "platform";
  const showUsersSummary =
    !target &&
    (group === "all" || group === "answer") &&
    parsed.mode === "all" &&
    matchesTerms(parsed.text, terms.users) &&
    usersListEntry?.scope === "platform";
  const showCreditsSummary =
    !target &&
    (group === "all" || group === "answer") &&
    parsed.mode === "all" &&
    matchesTerms(parsed.text, terms.credits) &&
    creditsEntry !== undefined;
  const kinds = [
    ...new Set([...targets.values()].map(({ kind }) => kind)),
  ].filter((kind) => {
    if (target) {
      return kind === target.kind;
    }
    if (group !== "all" && group !== "records") {
      return false;
    }
    if (parsed.mode === "records") {
      return kind !== "customer";
    }
    if (group === "records") {
      return !showRefunds || kind === "payment";
    }
    if (parsed.mode === "people") {
      return kind === "customer";
    }
    return (
      parsed.mode === "all" &&
      (kind === "customer" || (catalog.selfOnly && kind === "apiKey")) &&
      !showRefunds &&
      !matchesTerms(parsed.text, terms.bookBill)
    );
  });
  const records = useRecordMatches({
    kinds,
    query: lookup,
    companyId: catalog.companyId,
    user,
    locale,
    showRefunds,
    showUsersSummary,
    showCreditsSummary,
    onlyEligible: target?.entry.kind === "action" ? target.kind : undefined,
  });
  const toolResult = (entry: LibraryCatalogEntry): PaletteResult[] => {
    const route = routeKey(entry.route);
    const toolTarget = paletteToolTarget(entry, catalog, targets, findPeople);
    return toolTarget
      ? [
          {
            id: `tool:${route}`,
            title: labels.get(route) ?? paletteToolTitle(entry, parsed.text),
            description: paletteToolDescription(entry),
            category: jobNames.get(entry.job),
            entry,
            ...toolTarget,
          },
        ]
      : [];
  };

  const numberFormatter = new Intl.NumberFormat(toIntlLocale(locale));
  const answer: PaletteResult[] = [
    ...(showRefunds && paymentEntry && records.refundCount !== undefined
      ? [
          {
            id: "answer:refunds",
            title: t("refundAnswer"),
            description: t("refundNumber", {
              count: numberFormatter.format(records.refundCount),
            }),
            category: t("refundDescription"),
            destination: {
              route: paymentEntry.route,
              args: refundedPaymentsArgs,
            },
          },
        ]
      : []),
    ...(showUsersSummary && usersListEntry && records.userCount !== undefined
      ? [
          {
            id: "answer:users",
            title: t("usersAnswer"),
            description: t("usersNumber", {
              count: numberFormatter.format(records.userCount),
            }),
            category: t("usersDescription"),
            destination: {
              route: usersListEntry.route,
            },
          },
        ]
      : []),
    ...(showCreditsSummary &&
    creditsEntry &&
    records.creditBalance !== undefined
      ? [
          {
            id: "answer:credits",
            title: t("creditsAnswer"),
            description: t("creditsNumber", {
              count: numberFormatter.format(records.creditBalance),
            }),
            category: t("creditsDescription"),
            destination: {
              route: creditsEntry.route,
            },
          },
        ]
      : []),
  ];
  const recordResults = records.matches.flatMap((record): PaletteResult[] => {
    const args = target && bindRecord(target, record);
    const destination = target
      ? args && { route: target.entry.route, args }
      : recordDestination(targets, record);
    return destination
      ? [
          {
            id: `record:${record.kind}:${record.id}`,
            title: record.title,
            description: record.description,
            details: record.details,
            destination: {
              ...destination,
              recordTitle: record.title,
              recordKind: record.kind,
            },
            record,
          },
        ]
      : [];
  });
  // Pinned tools, searchable by name; the other groups skip them.
  const favorites = (
    !target && (parsed.mode === "all" || parsed.mode === "actions")
      ? (pinned ?? [])
      : []
  )
    .filter(
      (entry) =>
        (parsed.mode !== "actions" || entry.kind === "action") &&
        (!parsed.text ||
          textRank(
            `${entry.title} ${entry.fullTitle ?? ""} ${(entry.synonyms ?? []).join(" ")}`,
            parsed.text,
          ) > 0),
    )
    .flatMap(toolResult)
    .map((result) => ({ ...result, id: `favorite:${result.id}` }));
  const favoriteRoutes = new Set(
    favorites.flatMap(({ entry }) => (entry ? [routeKey(entry.route)] : [])),
  );
  const notFavorite = (result: PaletteResult): boolean =>
    !result.entry || !favoriteRoutes.has(routeKey(result.entry.route));
  const recentEntries =
    !target && (parsed.mode === "all" || parsed.mode === "people")
      ? readRecent(scope, catalog)
      : [];
  const recentTitles = shortcutTitles(recentEntries.map(({ entry }) => entry));
  const recent = recentEntries.flatMap((item): PaletteResult[] => {
    if (parsed.mode === "people" && item.recordKind !== "customer") {
      return [];
    }
    const toolTitle = recentTitles.get(item.entry.route) ?? item.entry.title;
    const title = item.recordTitle ?? toolTitle;
    return !parsed.text || textRank(`${title} ${item.entry.title}`, parsed.text)
      ? [
          {
            id: `recent:${recentDestinationId(item)}`,
            title,
            description: item.recordTitle
              ? toolTitle
              : jobNames.get(item.entry.job),
            destination: {
              route: item.entry.route,
              args: item.args,
              recordTitle: item.recordTitle,
              recordKind: item.recordKind,
            },
          },
        ]
      : [];
  });
  const browseTools = Boolean(
    parsed.text ||
    parsed.mode === "actions" ||
    group === "do" ||
    group === "tools",
  );
  const ranked =
    !target && browseTools
      ? rankTools(entries.values(), parsed, terms, labels)
      : [];
  const disambiguateToolResults = (items: PaletteResult[]): PaletteResult[] => {
    const titleCounts = Map.groupBy(items, ({ title }) => title);
    return items.map((item) => {
      if ((titleCounts.get(item.title)?.length ?? 0) <= 1 || !item.entry) {
        return item;
      }
      if (item.entry.fullTitle && item.entry.fullTitle !== item.title) {
        return { ...item, title: item.entry.fullTitle };
      }
      const context = item.entry.sectionLabel ?? item.entry.categoryLabel;
      return context && context !== item.title
        ? { ...item, title: `${item.title} · ${context}` }
        : item;
    });
  };
  const appResults =
    !target && onOpenApp && parsed.mode === "all" && parsed.text
      ? apps
          .map((app) => ({ app, rank: textRank(app.label, parsed.text) }))
          .filter(
            ({ app, rank }) =>
              rank > 0 && !favoriteRoutes.has(routeKey(app.defaultRoute)),
          )
          .toSorted((a, b) => b.rank - a.rank)
          .slice(0, 5)
          .map(({ app }) => ({ id: `app:${app.key}`, title: app.label, app }))
      : [];
  const appResultRoutes = new Set(
    appResults.map(({ app }) => routeKey(app.defaultRoute)),
  );
  const grouped: Record<ResultGroup, PaletteResult[]> = {
    answer,
    favorites: disambiguateToolResults(favorites),
    do: disambiguateToolResults(
      ranked
        .filter(({ kind }) => kind === "action")
        .flatMap(toolResult)
        .filter(notFavorite)
        .slice(0, 10),
    ),
    records: recordResults,
    tools: [
      ...appResults,
      ...disambiguateToolResults(
        ranked
          .filter(
            ({ kind, route }) =>
              kind !== "action" && !appResultRoutes.has(routeKey(route)),
          )
          .flatMap(toolResult)
          .filter(notFavorite)
          .slice(0, 10),
      ),
    ],
    // A plain tool visit to a favorite is already listed above.
    recent: recent.filter(
      ({ destination }) =>
        !destination ||
        destination.recordTitle !== undefined ||
        Object.keys(destination.args ?? {}).length > 0 ||
        !favoriteRoutes.has(routeKey(destination.route)),
    ),
  };
  const firstRanked = ranked[0];
  // The best hit stands on top: a page found by name comes before actions that
  // only mention the word.
  const pageFirst = firstRanked !== undefined && firstRanked.kind !== "action";
  const visibleGroups: readonly ResultGroup[] = target
    ? ["records"]
    : parsed.mode === "actions"
      ? ["favorites", "do"]
      : group !== "all"
        ? [group]
        : pageFirst && !showRefunds
          ? pageFirstGroups
          : resultGroups;
  const visible = visibleGroups.flatMap((key) => grouped[key]);
  const rankedId = firstRanked && `tool:${routeKey(firstRanked.route)}`;
  const selected =
    visible.find(({ id }) => id === selection) ??
    (showRefunds && group === "all" ? grouped.do[0] : undefined) ??
    visible.find(({ app }) => app && textRank(app.label, parsed.text) === 6) ??
    (group === "all" && rankedId
      ? visible.find(
          ({ id }) => id === rankedId || id === `favorite:${rankedId}`,
        )
      : undefined) ??
    visible[0];
  const selectedId = selected?.id;
  useEffect(() => {
    if (selectedId && restoreSelection.current === selectedId) {
      getElementById(resultRowId(listId, selectedId))?.scrollIntoView({
        block: "nearest",
      });
      restoreSelection.current = undefined;
    }
  }, [listId, selectedId]);
  const rememberSelection = (id: string): void =>
    setSelection({ scope, query, id });
  const openDestination = (destination: RecentDestination): void => {
    rememberRecent(scope, destination);
    const entry = entries.get(routeKey(destination.route));
    const href = entry && libraryPageHref(entry, locale);
    if (href) {
      onOpenChange(false);
      router.push(href);
      return;
    }
    onOpenTool(destination.route, destination.args);
  };
  const openResult = (result: PaletteResult): void => {
    rememberSelection(result.id);
    if (result.app) {
      if (result.app.link) {
        onOpenChange(false);
      }
      onOpenApp?.(result.app);
    } else if (result.destination) {
      openDestination(result.destination);
    } else if (result.pickerRoute) {
      const directory = paletteQueryForRoute(result.pickerRoute);
      setGroup("all");
      if (!directory) {
        setPicker({ scope, route: result.pickerRoute, previousQuery: query });
      }
      onQueryChange(directory ?? "");
      getElementById(inputId)?.focus();
    }
  };
  const goBack = (): void => {
    setPicker(undefined);
    onQueryChange(picker?.previousQuery ?? "");
    getElementById(inputId)?.focus();
  };
  const moveSelection = (
    key: "ArrowDown" | "ArrowUp",
    focus: boolean,
  ): void => {
    const next = nextResultId(
      visible.map(({ id }) => id),
      selectedId,
      key,
    );
    if (next) {
      rememberSelection(next);
      const row = getElementById(resultRowId(listId, next));
      if (focus) {
        row?.focus();
      }
      row?.scrollIntoView({ block: "nearest" });
    }
  };
  const previewActions =
    !target && selected?.record
      ? resolveRecordPreviewActions(selected.record, entries, targets, {
          openProfileLabel: t("openProfile"),
          viewPaymentsLabel: t("viewPayments"),
          openRecordLabel: t("openRecord"),
          paymentsView: ProcessorView.TRANSACTIONS,
          toolLabels: labels,
        })
      : [];
  const handleInputKeys = (event: InputKeyboardEvent<"text">): void => {
    if (composing.current || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const { key } = event;
    if (key === "Enter" && selected) {
      event.preventDefault();
      openResult(selected);
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      moveSelection(key, false);
    }
    if (key === "Tab" && !event.shiftKey && previewActions.length > 0) {
      event.preventDefault();
      getElementById(`${previewActionsId}-0`)?.focus();
    }
  };
  const handleResultKeys = (event: DivKeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveSelection(event.key, true);
    }
    if (event.key === "Tab" && !event.shiftKey && previewActions.length > 0) {
      event.preventDefault();
      getElementById(`${previewActionsId}-0`)?.focus();
    }
  };
  const placeholder = target
    ? t(recordPlaceholders[target.kind])
    : parsed.mode === "people"
      ? t("peoplePlaceholder")
      : parsed.mode === "records"
        ? t("recordPlaceholder")
        : catalog.selfOnly
          ? t("customerPlaceholder")
          : t("placeholder");
  const peoplePicker = parsed.mode === "people" && kinds.includes("customer");
  const targetTitle = target
    ? (labels.get(routeKey(target.entry.route)) ?? target.entry.title)
    : peoplePicker
      ? t("findCustomer")
      : undefined;
  const waitForLookup =
    records.pending ||
    Boolean(kinds.length && parsed.text && lookup !== parsed.text);
  const selectedEntry = selected?.entry;
  const previewSteps = selectedEntry
    ? needsRecordPicker(selectedEntry)
      ? [t("stepChooseRecord"), t("stepReviewAction"), t("stepConfirmAction")]
      : selectedEntry.kind === "action"
        ? [t("stepFillDetails"), t("stepRunAndView")]
        : selectedEntry.kind === "dashboard" || selectedEntry.kind === "report"
          ? [t("stepInspectMetrics")]
          : [t("stepBrowseFilter")]
    : [];
  const previewWhoCan = selectedEntry
    ? selectedEntry.publicPlatformRead
      ? t("scopePublic")
      : selectedEntry.scope === "self"
        ? t("scopeSelf")
        : selectedEntry.scope === "company"
          ? t("scopeCompany")
          : t("scopePlatform")
    : undefined;
  const previewSurfaces = selectedEntry?.surfaces?.length
    ? selectedEntry.surfaces
        .map((surface) =>
          surface === "web"
            ? t("surfaceWeb")
            : surface === "cli"
              ? t("surfaceCli")
              : surface === "mcp"
                ? t("surfaceMcp")
                : t("surfaceAi"),
        )
        .join(", ")
    : undefined;
  const emptyLabel = waitForLookup
    ? t("loading")
    : records.failed
      ? t("lookupFailed")
      : !parsed.text &&
          (target || parsed.mode === "people" || parsed.mode === "records")
        ? placeholder
        : !parsed.text && (group === "recent" || group === "all")
          ? t("emptyRecent")
          : t("empty");

  return (
    <Div
      aria-busy={waitForLookup || undefined}
      data-palette-ready={waitForLookup ? undefined : "true"}
      className="flex min-h-0 min-w-0 flex-col overflow-hidden"
    >
      <Div className="flex shrink-0 items-center gap-2 px-4 py-1 pe-14">
        {targetTitle ? (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={goBack}
            aria-label={t("backToSearch")}
          >
            <ArrowLeft className="size-4" />
          </Button>
        ) : (
          <Search
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        )}
        <Input
          id={inputId}
          className="min-h-12 min-w-0 flex-1 border-0 bg-transparent px-0 text-base shadow-none placeholder:text-muted-foreground"
          type="text"
          aria-label={
            target || parsed.mode !== "all" ? placeholder : t("search")
          }
          aria-describedby={keyboardHintsId}
          autoComplete="off"
          spellCheck={false}
          maxLength={200}
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setSelection(undefined);
          }}
          onKeyDown={handleInputKeys}
        />
        {!targetTitle && (
          <Div className="hidden items-center gap-3 text-xs text-muted-foreground lg:flex">
            {kinds.includes("customer") && (
              <Span>
                <Span className="me-1 rounded border bg-muted px-1.5 py-0.5 font-mono">
                  {prefixes.people}
                </Span>
                {t("people")}
              </Span>
            )}
            {targets.size > 0 && (
              <Span>
                <Span className="me-1 rounded border bg-muted px-1.5 py-0.5 font-mono">
                  {prefixes.records}
                </Span>
                {t("records")}
              </Span>
            )}
            <Span>
              <Span className="me-1 rounded border bg-muted px-1.5 py-0.5 font-mono">
                {prefixes.actions}
              </Span>
              {t("actions")}
            </Span>
          </Div>
        )}
      </Div>
      <ToolsScopeCaption
        {...scopeCaption}
        locale={locale}
        className="shrink-0 border-b px-4 pb-2"
      />
      <Span {...liveStatus} className="sr-only">
        {selected?.title}
      </Span>
      {targetTitle ? (
        <Div className="border-b px-4 py-2">
          <Div className="text-sm font-semibold">{targetTitle}</Div>
          <Div className="text-xs text-muted-foreground">
            {t("chooseRecord")}
          </Div>
        </Div>
      ) : (
        <Div className="shrink-0 border-b px-3 py-1.5 sm:px-4 sm:py-2">
          <Div className="flex flex-wrap items-center gap-1">
            {(["all", ...resultGroups] as const).map((key) => (
              <Button
                key={key}
                type="button"
                variant={group === key ? "secondary" : "ghost"}
                size="sm"
                className="h-auto min-h-7 shrink-0 gap-1 rounded-md px-2 py-1 text-xs sm:min-h-8 sm:gap-1.5 sm:px-3 sm:text-xs"
                aria-pressed={group === key}
                onClick={() => {
                  setGroup(key);
                  if (parsed.mode !== "all") {
                    onQueryChange(parsed.text);
                  }
                }}
              >
                {t(key)}
                <Span className="tabular-nums text-muted-foreground">
                  {key === "all"
                    ? resultGroups.reduce(
                        (total, resultGroup) =>
                          total + grouped[resultGroup].length,
                        0,
                      )
                    : grouped[key].length}
                </Span>
              </Button>
            ))}
          </Div>
        </Div>
      )}
      <Div className="flex min-h-0 min-w-0 flex-1 flex-col lg:grid lg:min-h-56 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Div className="relative flex min-h-0 min-w-0 flex-1 flex-col lg:border-e">
          <Div
            className="min-w-0 flex-1 overflow-y-auto scroll-pb-8 p-2 pb-8 lg:max-h-[min(65dvh,32rem)]"
            onKeyDown={handleResultKeys}
          >
            {visibleGroups.map((key) => {
              const Icon = resultIcons[key];
              const results = grouped[key];
              if (!results.length) {
                return null;
              }
              return (
                <Div
                  key={key}
                  className={
                    key === "answer"
                      ? "mb-2 rounded-lg border border-primary/25 bg-primary/5 p-1"
                      : "mb-2 last:mb-0"
                  }
                >
                  <H3
                    id={`${listId}-${key}`}
                    className={`px-2 py-1.5 text-xs font-semibold uppercase tracking-wide ${key === "answer" ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {t(key)}
                  </H3>
                  <Ul
                    aria-labelledby={`${listId}-${key}`}
                    className="m-0 list-disc p-0 marker:text-transparent"
                  >
                    {results.map((result) => {
                      const ResultIcon = result.record
                        ? recordIcons[result.record.kind]
                        : Icon;
                      const route =
                        result.destination?.route ??
                        result.entry?.route ??
                        result.pickerRoute;
                      const entry =
                        result.entry ??
                        (route ? entries.get(routeKey(route)) : undefined);
                      const app =
                        result.app ??
                        findToolsApp(
                          apps,
                          entry?.route ?? route,
                          entry?.category,
                        );
                      const hidden =
                        app && isLauncherAppHidden(hiddenApps, app.key);

                      return (
                        <Li key={result.id}>
                          <Button
                            id={resultRowId(listId, result.id)}
                            type="button"
                            variant="ghost"
                            tabIndex={result.id === selectedId ? 0 : -1}
                            aria-current={
                              result.id === selectedId ? "true" : undefined
                            }
                            className={cn(
                              "h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-md px-2 py-2 text-start hover:bg-accent aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground",
                              (key === "tools" || key === "do") &&
                                "[&>span>span:nth-child(2)]:line-clamp-2",
                            )}
                            onMouseEnter={() => {
                              if (result.id !== selectedId) {
                                rememberSelection(result.id);
                              }
                            }}
                            onClick={() => openResult(result)}
                          >
                            <ResultIcon
                              className="size-4 shrink-0 self-start text-muted-foreground"
                              aria-hidden="true"
                            />
                            <RecordSearchRow
                              title={result.title}
                              description={result.description}
                              details={
                                [
                                  result.details,
                                  hidden
                                    ? shellT("appSelection.hidden")
                                    : undefined,
                                ]
                                  .filter(Boolean)
                                  .join(" · ") || undefined
                              }
                            />
                            <ArrowRight
                              className="size-4 shrink-0 self-start text-muted-foreground"
                              aria-hidden="true"
                            />
                          </Button>
                        </Li>
                      );
                    })}
                  </Ul>
                </Div>
              );
            })}
            <Div
              {...liveStatus}
              className={
                visible.length
                  ? "sr-only"
                  : "px-3 py-5 text-sm text-muted-foreground"
              }
            >
              {visible.length ? undefined : emptyLabel}
            </Div>
          </Div>
          <Div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-popover via-popover/75 to-transparent"
          />
        </Div>
        {selected && (
          <Div
            className={cn(
              "min-w-0 shrink-0 overflow-y-auto bg-muted/15 p-4 lg:max-h-[min(65dvh,32rem)] lg:p-5",
              previewActions.length
                ? "max-h-48 border-t pb-[max(1rem,env(safe-area-inset-bottom))] lg:border-t-0"
                : "hidden lg:block",
            )}
          >
            <Div className="hidden text-xs font-semibold uppercase tracking-wide text-muted-foreground lg:block">
              {t("preview")}
            </Div>
            <Div className="mt-2 hidden space-y-4 lg:block">
              <RecordSearchRow
                title={selected.title}
                description={selected.description}
                details={selected.details}
              />
              {previewSteps.length > 0 && (
                <Ul className="m-0 list-none space-y-1.5 p-0">
                  {previewSteps.map((step, index) => (
                    <Li
                      key={step}
                      className="flex items-start gap-2 text-xs text-foreground"
                    >
                      <Span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-semibold tabular-nums text-muted-foreground">
                        {index + 1}
                      </Span>
                      <Span className="min-w-0 flex-1 leading-relaxed">
                        {step}
                      </Span>
                    </Li>
                  ))}
                </Ul>
              )}
              {(previewWhoCan || selected.category) && (
                <Div className="space-y-1.5 border-t pt-3 text-xs">
                  {previewWhoCan && (
                    <Div className="flex items-baseline justify-between gap-3">
                      <Span className="shrink-0 text-muted-foreground">
                        {t("whoCan")}
                      </Span>
                      <Span className="min-w-0 truncate text-end font-medium text-foreground">
                        {previewWhoCan}
                      </Span>
                    </Div>
                  )}
                  {selected.category && (
                    <Div className="flex items-baseline justify-between gap-3">
                      <Span className="shrink-0 text-muted-foreground">
                        {t("job")}
                      </Span>
                      <Span className="min-w-0 truncate text-end font-medium text-foreground">
                        {selected.category}
                      </Span>
                    </Div>
                  )}
                </Div>
              )}
              {(previewSurfaces || selectedEntry?.cliCommand) && (
                <SectionGroup
                  title={t("alsoAs")}
                  collapsible
                  defaultOpen={false}
                >
                  {previewSurfaces && (
                    <Div className="text-xs text-muted-foreground">
                      {previewSurfaces}
                    </Div>
                  )}
                  {selectedEntry?.cliCommand && (
                    <Div className="mt-2 flex items-center gap-2 rounded-md border bg-background px-2.5 py-2 font-mono text-xs text-muted-foreground">
                      <Terminal
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <Span className="min-w-0 truncate">{`vibe ${formatCliHint(selectedEntry.cliCommand)}`}</Span>
                    </Div>
                  )}
                </SectionGroup>
              )}
            </Div>
            {previewActions.length > 0 && (
              <Div className="space-y-2 lg:mt-4 lg:border-t lg:pt-3">
                <Div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("recordActions")}
                </Div>
                <Div className="flex flex-wrap gap-2">
                  {previewActions.map(({ key, label, route, args }, index) => (
                    <Button
                      key={key}
                      id={`${previewActionsId}-${index}`}
                      type="button"
                      variant={index === 0 ? "secondary" : "outline"}
                      size="sm"
                      className="h-auto whitespace-normal"
                      onClick={() => {
                        rememberSelection(selected.id);
                        openDestination({
                          route,
                          args,
                          recordTitle: selected.title,
                          recordKind: selected.record?.kind,
                        });
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </Div>
              </Div>
            )}
          </Div>
        )}
      </Div>
      {visible.length > 0 && records.failed && (
        <Div
          {...liveStatus}
          className="border-t px-4 py-2 text-xs text-muted-foreground"
        >
          {t("lookupFailed")}
        </Div>
      )}
      <Div
        id={keyboardHintsId}
        className="hidden shrink-0 border-t px-4 py-2 text-xs text-muted-foreground lg:block"
      >
        {t("keys")}
      </Div>
    </Div>
  );
}
