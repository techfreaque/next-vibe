"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { cn } from "../../unified-ui/_shared/cn";
import { useAddressState } from "../../unified-ui/hooks/use-address-state";
import { scopedTranslation as shellTranslation } from "../shell/i18n";
import { type AppActions, isModuleCard } from "./actions";
import { AppChoiceCard, AppStoreCard } from "./app-card";
import { AppDialog } from "./app-dialog";
import type { AppCard, AppsResponse } from "./definition";
import { appCardGroups } from "./enum";
import { scopedTranslation } from "./i18n";
import { alsoSwitched, closedModules } from "./module-effects";
import { SetCards } from "./set-cards";
import {
  type AppSetId,
  appsOfSets,
  findByWords,
  findSets,
  parseSetIds,
  usefulSets,
} from "./sets";

/** Separates the keys in the address. No key contains it. */
const KEY_SEPARATOR = ".";

/** The screen as a step: everything marked is saved together at the end. */
export interface AppsChoice {
  /** Leaves out what this step cannot save. */
  offered?: (app: AppCard) => boolean;
  /** Marked while no set is chosen. */
  initial: readonly string[];
  /** Stays marked whichever set is chosen. */
  always: readonly string[];
  /** Chosen before the person touches anything. */
  sets?: readonly AppSetId[];
  submitLabel: string;
  /** What has to be switched on for everyone along with the marked apps. */
  note?: (marked: readonly AppCard[]) => string | undefined;
  onSave: (marked: readonly AppCard[]) => Promise<void>;
  /** The button before the main one, such as "Skip for now". */
  secondary?: { label: string; onClick: () => void };
}

/**
 * The one screen for apps: the page in Settings, the step of the setup and of
 * the first day. What a person searched, chose or opened is in the address.
 */
export function AppsView({
  data,
  actions,
  locale,
  choice,
}: {
  data: AppsResponse;
  actions: AppActions;
  locale: CountryLanguage;
  choice?: AppsChoice;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: shellT } = shellTranslation.scopedT(locale);
  const address = useAddressState();
  const query = address.get("q") ?? "";
  const setsInAddress = address.get("set");
  const setIds =
    setsInAddress === undefined
      ? (choice?.sets ?? [])
      : parseSetIds(setsInAddress);
  const picks = address.get("pick");
  // A set on the page itself opens the same choice as a step does.
  const choosing =
    choice !== undefined || setIds.length > 0 || picks !== undefined;
  const pageChoice = choosing && choice === undefined;

  const apps = pageChoice
    ? data.apps.filter(({ key }) => !isModuleCard(key))
    : data.apps.filter((app) => choice?.offered?.(app) ?? true);
  const keys = apps.map(({ key }) => key);
  const realApps = apps.filter(({ key }) => !isModuleCard(key));
  const settable = realApps.map(({ key }) => key);

  let markedKeys: readonly string[] = choice?.initial ?? [];
  if (picks !== undefined) {
    markedKeys = picks.split(KEY_SEPARATOR);
  } else if (setIds.length > 0) {
    markedKeys = [...appsOfSets(setIds, settable), ...(choice?.always ?? [])];
  }
  const marked = apps.filter(({ key }) => markedKeys.includes(key));
  const missing = marked.filter(({ state }) => state !== "mine");

  const sets = usefulSets(settable);
  const foundSets = query.trim() ? findSets(sets, query, locale) : sets;
  const foundApps = query.trim()
    ? findByWords(
        apps,
        query,
        locale,
        ({ name, pages }) => `${name} ${pages.join(" ")}`,
      )
    : apps;
  const nothing = foundSets.length === 0 && foundApps.length === 0;
  const shownSets = nothing ? sets : foundSets;
  // Words that fit a kind of work only: show what that work needs.
  const shownKeys = nothing
    ? keys
    : foundApps.length > 0
      ? foundApps.map(({ key }) => key)
      : appsOfSets(
          foundSets.map(({ id }) => id),
          settable,
        );

  const mark = (next: readonly string[]): void =>
    address.set(
      { pick: keys.filter((key) => next.includes(key)).join(KEY_SEPARATOR) },
      { replace: true },
    );
  const toggleSet = (id: AppSetId): void => {
    const next = setIds.includes(id)
      ? setIds.filter((item) => item !== id)
      : [...setIds, id];
    address.set({
      set: next.length > 0 || choice?.sets ? next.join(",") : undefined,
      pick: undefined,
    });
  };
  const add = async (cards: readonly AppCard[]): Promise<boolean> => {
    const closed = closedModules(cards);
    if (closed.length > 0 && !(await actions.switchModules(closed, true))) {
      return false;
    }
    return actions.show(
      cards
        .filter(({ key }) => !isModuleCard(key))
        .map(({ key }) => ({ key, hidden: false })),
    );
  };
  const remove = ({ key }: AppCard): void =>
    void actions.show([{ key, hidden: true }]);

  const opened = choosing
    ? undefined
    : data.apps.find(({ key }) => key === address.get("app"));
  const switchedOn = pageChoice
    ? alsoSwitched(data, closedModules(missing), true, []).map(
        ({ name }) => name,
      )
    : [];
  const note = choice
    ? choice.note?.(marked)
    : switchedOn.length > 0
      ? t("switchOnAlso", { names: switchedOn.join(", ") })
      : undefined;
  const only = missing.length === 1 ? missing[0] : undefined;
  let summary: string;
  if (marked.length === 0) {
    summary = t("markedNone");
  } else if (!pageChoice) {
    summary = t("marked", {
      count: marked.length,
      names: marked.map(({ name }) => name).join(", "),
    });
  } else if (only) {
    summary = t("addsOne", { name: only.name });
  } else if (missing.length > 0) {
    summary = t("adds", {
      count: missing.length,
      names: missing.map(({ name }) => name).join(", "),
    });
  } else {
    summary = t("haveAll");
  }
  const leaveChoice = (): void =>
    address.set({ set: undefined, pick: undefined });
  const secondary = choice
    ? choice.secondary
    : { label: t("cancel"), onClick: leaveChoice };

  return (
    <Div className="flex min-w-0 flex-col gap-6">
      <Div className="flex max-w-3xl flex-col gap-3">
        <Input
          aria-label={t("search")}
          placeholder={t("search")}
          value={query}
          className="h-11"
          onChange={(event) =>
            address.set(
              { q: event.target.value || undefined },
              { replace: true },
            )
          }
        />
        {!choice && (
          <P className="text-sm text-muted-foreground">
            {t("onlyYou")}
            {data.modules && !data.modules.locked && ` ${t("forEveryone")}`}
          </P>
        )}
        {nothing && <P aria-live="polite">{t("noMatch")}</P>}
      </Div>
      {shownSets.length > 0 && (
        <SetCards
          sets={shownSets}
          apps={realApps}
          picked={setIds}
          locale={locale}
          firstDay={choice !== undefined}
          onToggle={toggleSet}
        />
      )}
      {appCardGroups.map((group) => {
        const cards = apps.filter(
          (app) => app.group === group && shownKeys.includes(app.key),
        );
        return cards.length === 0 ? null : (
          <Div key={group} className="flex flex-col gap-3">
            <Div className="flex items-center gap-3">
              <H2 className="m-0 border-none p-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {group === "installation"
                  ? t("installation")
                  : shellT(`launcherGroups.${group}`)}
              </H2>
              <Div className="h-px flex-1 bg-border" />
            </Div>
            <Div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((app) =>
                choosing ? (
                  <AppChoiceCard
                    key={app.key}
                    app={app}
                    marked={
                      marked.includes(app) &&
                      !(pageChoice && app.state === "mine")
                    }
                    disabled={actions.busy}
                    note={
                      pageChoice && app.state === "mine"
                        ? t("yours")
                        : undefined
                    }
                    onToggle={() =>
                      mark(
                        marked.includes(app)
                          ? markedKeys.filter((key) => key !== app.key)
                          : [...markedKeys, app.key],
                      )
                    }
                  />
                ) : (
                  <AppStoreCard
                    key={app.key}
                    app={app}
                    locale={locale}
                    busy={actions.busy}
                    canSwitchOff={
                      app.module !== undefined && data.modules?.locked === false
                    }
                    onDetails={() => address.set({ app: app.key })}
                    onAdd={() => {
                      // What it switches on for everyone is said before it is.
                      if (app.state === "off") {
                        address.set({ app: app.key });
                      } else {
                        void add([app]);
                      }
                    }}
                    onRemove={() => remove(app)}
                  />
                ),
              )}
            </Div>
          </Div>
        );
      })}
      {actions.error && !opened && (
        <P role="alert" className="text-sm text-destructive">
          {actions.error}
        </P>
      )}
      {choosing && (
        <Div
          className={cn(
            "sticky bottom-0 z-20 flex flex-col gap-3 border-t py-3 lg:flex-row lg:items-center lg:justify-between",
            choice ? "bg-card" : "bg-background",
          )}
        >
          <Div className="min-w-0 flex-1 text-sm" aria-live="polite">
            <P className="line-clamp-2">{summary}</P>
            {note && <P className="text-muted-foreground">{note}</P>}
          </Div>
          <Div className="flex flex-wrap gap-2">
            {secondary && (
              <Button
                type="button"
                variant="ghost"
                disabled={actions.busy}
                onClick={secondary.onClick}
              >
                {secondary.label}
              </Button>
            )}
            {choice && (
              <Button
                type="button"
                variant="outline"
                disabled={actions.busy || marked.length === 0}
                onClick={() => mark([])}
              >
                {t("clear")}
              </Button>
            )}
            {(choice || missing.length > 0) && (
              <Button
                type="button"
                disabled={actions.busy}
                onClick={async () => {
                  if (choice) {
                    await choice.onSave(marked);
                  } else if (await add(missing)) {
                    leaveChoice();
                  }
                }}
              >
                {choice?.submitLabel ??
                  (only
                    ? t("addOne")
                    : t("addCount", { count: missing.length }))}
              </Button>
            )}
          </Div>
        </Div>
      )}
      {opened && (
        <AppDialog
          app={opened}
          data={data}
          locale={locale}
          actions={actions}
          onAdd={() => void add([opened])}
          onRemove={() => remove(opened)}
          onClose={() => address.set({ app: undefined })}
        />
      )}
    </Div>
  );
}
