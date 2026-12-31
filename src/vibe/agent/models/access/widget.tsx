"use client";

import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import {
  AUDIENCE_ROLES,
  audienceLabel,
  type AudienceRole,
} from "next-vibe/identity/roles/audience";
import { AutocompleteField } from "next-vibe/ui/components/autocomplete-field";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MultiSelect } from "next-vibe/ui/components/multi-select";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useMemo, useState } from "react";

import { agentAvailabilityStore } from "../../availability/env-availability-state";
import { findModelName } from "../all-models";
import endpoints, { type ApprovedModelsResponse } from "./definition";
import {
  APPROVAL_KINDS,
  type ApprovalKind,
  type DefaultModelKind,
} from "./rules";

type Row = ApprovedModelsResponse["models"][number];
type Roles = NonNullable<Row["roles"]>;
type AccessT = ReturnType<typeof useWidgetTranslation<typeof endpoints.GET>>;

/** Rows drawn at once. A search or "show more" brings the rest. */
const PAGE_SIZE = 40;

interface Draft {
  restricted: boolean;
  /** First id of a row to the roles that may use it. */
  approved: Record<string, Roles>;
  defaults: Partial<Record<DefaultModelKind, string | null>>;
}

/** What is saved now. Choosing starts with the models that answer already. */
function savedDraft(value: ApprovedModelsResponse): Draft {
  const running = new Set(
    value.currentDefaults.flatMap((entry) =>
      entry.running ? [entry.running.id] : [],
    ),
  );
  return {
    restricted: value.restricted,
    approved: Object.fromEntries(
      value.models.flatMap((row): [string, Roles][] =>
        value.restricted
          ? row.roles
            ? [[row.ids[0], row.roles]]
            : []
          : row.ids.some((id) => running.has(id))
            ? [[row.ids[0], []]]
            : [],
      ),
    ),
    defaults: Object.fromEntries(
      value.currentDefaults.map(({ kind, modelId }) => [kind, modelId]),
    ),
  };
}

function matches(row: Row, query: string): boolean {
  const text = [row.name, row.maker, ...row.providers].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

/** Whether anybody may use a model, so it can start for people who chose none. */
function isOpen(
  value: ApprovedModelsResponse,
  draft: Draft,
  id: string | null | undefined,
): boolean {
  return (
    !draft.restricted ||
    value.models.some(
      ({ ids }) =>
        id !== null &&
        id !== undefined &&
        ids.includes(id) &&
        draft.approved[ids[0]]?.length === 0,
    )
  );
}

/** A voice alone says little: "Nova" is one of several of "OpenAI (tts-1)". */
function startName({ kind, name }: Row, id: string): string {
  const own = findModelName(id) ?? name;
  return kind === "voice" && own !== name ? `${own} · ${name}` : own;
}

/** What starts for a kind: the choice here, else what the app picks. */
function startingModel(
  value: ApprovedModelsResponse,
  draft: Draft,
  kind: DefaultModelKind,
): string | undefined {
  return (
    draft.defaults[kind] ??
    value.currentDefaults.find((entry) => entry.kind === kind)?.running?.id
  );
}

function ScopeChoice({
  restricted,
  onChange,
  t,
}: {
  restricted: boolean;
  onChange: (restricted: boolean) => void;
  t: AccessT;
}): JSX.Element {
  return (
    <ChoiceCards
      id="model-scope"
      label={t("scope.title")}
      columns
      value={restricted ? "selected" : "all"}
      options={(["all", "selected"] as const).map((choice) => ({
        value: choice,
        title: t(`scope.${choice}`),
        hint: t(`scope.${choice}Hint`),
      }))}
      onChange={(choice) => onChange(choice === "selected")}
    />
  );
}

function DefaultModels({
  value,
  draft,
  problem,
  onChange,
  t,
}: {
  value: ApprovedModelsResponse;
  draft: Draft;
  /** Why no new chat could start. */
  problem?: string;
  onChange: (kind: DefaultModelKind, modelId: string | null) => void;
  t: AccessT;
}): JSX.Element {
  const kinds = value.currentDefaults.map(({ kind, running }) => {
    const rows = value.models.filter(
      (row) =>
        row.kind === kind &&
        row.providers.length > 0 &&
        (!draft.restricted || draft.approved[row.ids[0]]?.length === 0),
    );
    return {
      kind,
      running,
      runs: rows.find(({ ids }) => running && ids.includes(running.id)),
      options: rows.flatMap((row) =>
        (kind === "voice" ? row.ids : row.ids.slice(0, 1)).map((id) => ({
          value: id,
          label: toTranslatedKey(findModelName(id) ?? row.name),
          // A voice stands under its engine, a model under who made it.
          category: toTranslatedKey(
            kind === "voice"
              ? row.name
              : (row.ownServer ? row.providers[0] : "") || row.maker,
          ),
          selectedLabel: toTranslatedKey(startName(row, id)),
          description: toTranslatedKey(row.providers.join(", ")),
        })),
      ),
    };
  });
  return (
    <SectionGroup title={t("defaults.title")} subtitle={t("defaults.hint")}>
      <Div className="grid gap-4 @lg:grid-cols-2">
        {kinds.map(({ kind, running, runs, options }) => (
          <Div key={kind} className="flex min-w-0 flex-col gap-1.5">
            <Span className="text-sm font-medium">{t(`kinds.${kind}`)}</Span>
            <AutocompleteField
              aria-label={t(`kinds.${kind}`)}
              value={draft.defaults[kind] ?? ""}
              onChange={(next) => onChange(kind, next || null)}
              options={options}
              allowCustom={false}
              disabled={options.length === 0}
              placeholder={
                running && runs
                  ? t("defaults.automatic", {
                      model: startName(runs, running.id),
                    })
                  : t("defaults.none")
              }
              searchPlaceholder={t("defaults.search")}
            />
            {kind === "chat" && problem && (
              <P role="alert" className="text-sm text-destructive">
                {problem}
              </P>
            )}
          </Div>
        ))}
      </Div>
    </SectionGroup>
  );
}

function ModelList({
  models,
  audiences,
  approved,
  onChange,
  t,
}: {
  models: Row[];
  /** The groups this installation has. */
  audiences: readonly AudienceRole[];
  approved: Draft["approved"];
  onChange: (approved: Draft["approved"]) => void;
  t: AccessT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<ApprovalKind | null>(null);
  const [provider, setProvider] = useState("");
  const [approvedOnly, setApprovedOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const kinds = APPROVAL_KINDS.filter((candidate) =>
    models.some((row) => row.kind === candidate),
  );
  const providers = useMemo(() => {
    const namesOf = (own: boolean): string[] =>
      [
        ...new Set(
          models.flatMap((row) => (row.ownServer === own ? row.providers : [])),
        ),
      ].toSorted((a, b) => a.localeCompare(b));
    return [...new Set([...namesOf(true), ...namesOf(false)])];
  }, [models]);
  // What was approved when the list opened comes first and stays in place.
  const [first] = useState(() => new Set(Object.keys(approved)));
  const shown = [
    ...models.filter(({ ids }) => first.has(ids[0])),
    ...models.filter(({ ids }) => !first.has(ids[0])),
  ].filter(
    (row) =>
      (kind === null || row.kind === kind) &&
      (!provider || row.providers.includes(provider)) &&
      (!approvedOnly || row.ids[0] in approved) &&
      matches(row, query.trim()),
  );
  const shownApproved = shown.flatMap(({ ids: [id] }) =>
    id in approved ? [id] : [],
  );
  const roleOptions = (
    chosen: Roles,
  ): { value: AudienceRole; label: ReturnType<typeof audienceLabel> }[] =>
    AUDIENCE_ROLES.filter(
      (role) => audiences.includes(role) || chosen.includes(role),
    ).map((role) => ({ value: role, label: audienceLabel(role, locale) }));
  /** What the approved models shown have in common, undefined where they differ. */
  const sharedRoles =
    new Set(shownApproved.map((id) => approved[id].join())).size === 1
      ? approved[shownApproved[0]]
      : undefined;
  const allShown = shown.every((row) => row.ids[0] in approved);
  const set = (rows: Row[], roles: Roles | null): void => {
    const next = { ...approved };
    for (const { ids } of rows) {
      if (roles) {
        next[ids[0]] = next[ids[0]] ?? roles;
      } else {
        delete next[ids[0]];
      }
    }
    onChange(next);
  };

  return (
    <SectionGroup
      title={t("list.title")}
      subtitle={t("list.count", {
        approved: models.filter((row) => row.ids[0] in approved).length,
        total: models.length,
      })}
    >
      <Div className="flex flex-col gap-4">
        <Input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setLimit(PAGE_SIZE);
          }}
          placeholder={t("list.search")}
          aria-label={t("list.search")}
        />
        <Div className="flex flex-wrap gap-2">
          {[null, ...kinds].map((candidate) => (
            <Button
              key={candidate ?? "all"}
              type="button"
              size="sm"
              variant={kind === candidate ? "default" : "outline"}
              aria-pressed={kind === candidate}
              onClick={() => {
                setKind(candidate);
                setLimit(PAGE_SIZE);
              }}
            >
              {candidate ? t(`kinds.${candidate}`) : t("list.allKinds")}
            </Button>
          ))}
        </Div>
        {providers.length > 1 && (
          <AutocompleteField
            className="w-full @lg:w-72"
            aria-label={t("list.provider")}
            value={provider}
            onChange={(next) => {
              setProvider(next);
              setLimit(PAGE_SIZE);
            }}
            options={providers.map((name) => ({
              value: name,
              label: toTranslatedKey(name),
            }))}
            allowCustom={false}
            placeholder={t("list.allProviders")}
            searchPlaceholder={t("list.provider")}
          />
        )}
        <Div className="flex flex-wrap items-center justify-between gap-3">
          <Label className="flex cursor-pointer items-center gap-2 text-sm font-normal">
            <Switch
              checked={approvedOnly}
              onCheckedChange={setApprovedOnly}
              aria-label={t("list.approvedOnly")}
            />
            {t("list.approvedOnly")}
          </Label>
          {shown.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => set(shown, allShown ? null : [])}
            >
              {t(allShown ? "list.removeShown" : "list.approveShown")}
            </Button>
          )}
        </Div>
        {shownApproved.length > 1 && (
          <Div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Span className="min-w-0 grow basis-56 text-sm">
              {t("list.whoShown")}
            </Span>
            <MultiSelect
              className="w-full @lg:w-72"
              aria-label={t("list.whoShown")}
              options={roleOptions(sharedRoles ?? [])}
              value={sharedRoles ?? []}
              searchable={false}
              placeholder={t(sharedRoles ? "list.everyone" : "list.mixed")}
              onChange={(next) => {
                const roles = AUDIENCE_ROLES.filter((role) =>
                  next.includes(role),
                );
                onChange({
                  ...approved,
                  ...Object.fromEntries(shownApproved.map((id) => [id, roles])),
                });
              }}
            />
          </Div>
        )}
        {shown.length === 0 ? (
          <P className="py-6 text-center text-sm text-muted-foreground">
            {t("list.empty")}
          </P>
        ) : (
          <Div className="flex flex-col divide-y border-y">
            {shown.slice(0, limit).map((row) => {
              const id = row.ids[0];
              const roles = approved[id];
              return (
                <Div
                  key={`${row.kind}:${id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
                >
                  <Label className="flex min-w-0 grow basis-56 cursor-pointer items-start gap-3">
                    <Checkbox
                      checked={roles !== undefined}
                      onCheckedChange={(checked) =>
                        set([row], checked ? [] : null)
                      }
                      aria-label={t("list.approve", { model: row.name })}
                      className="mt-0.5 shrink-0"
                    />
                    <Span className="flex min-w-0 flex-col gap-0.5 leading-snug">
                      <Span className="text-sm font-medium wrap-anywhere">
                        {row.name}
                      </Span>
                      <Span className="text-xs font-normal text-muted-foreground">
                        {row.providers.length > 0
                          ? [
                              kind === null ? t(`kinds.${row.kind}`) : "",
                              row.providers.includes(row.maker)
                                ? ""
                                : row.maker,
                              row.providers.join(", "),
                            ]
                              .filter(Boolean)
                              .join(" · ")
                          : t("list.noProvider")}
                      </Span>
                    </Span>
                  </Label>
                  {roles && (
                    <MultiSelect
                      className="w-full @lg:w-72"
                      aria-label={t("list.who", { model: row.name })}
                      options={roleOptions(roles)}
                      value={roles}
                      searchable={false}
                      placeholder={t("list.everyone")}
                      onChange={(next) =>
                        onChange({
                          ...approved,
                          [id]: AUDIENCE_ROLES.filter((role) =>
                            next.includes(role),
                          ),
                        })
                      }
                    />
                  )}
                </Div>
              );
            })}
          </Div>
        )}
        {shown.length > limit && (
          <Button
            type="button"
            variant="outline"
            className="self-center"
            onClick={() => setLimit(limit + PAGE_SIZE)}
          >
            {t("list.showMore", {
              count: Math.min(PAGE_SIZE, shown.length - limit),
            })}
          </Button>
        )}
      </Div>
    </SectionGroup>
  );
}

function ApprovedModelsText({
  value,
  t,
}: {
  value: ApprovedModelsResponse;
  t: AccessT;
}): JSX.Element {
  const locale = useWidgetLocale();
  return (
    <Div className="flex flex-col gap-2">
      <Span className="font-medium">
        {t(value.restricted ? "scope.selected" : "scope.all")}
      </Span>
      {value.currentDefaults.map(({ kind, running }) => (
        <Span key={kind}>
          {`${t(`kinds.${kind}`)}: ${running?.name ?? t("defaults.none")}`}
        </Span>
      ))}
      {value.restricted &&
        value.models.map(({ ids, kind, name, roles }) =>
          roles ? (
            <Span key={`${kind}:${ids[0]}`}>
              {`${name} (${ids[0]}): ${
                roles.length > 0
                  ? roles.map((role) => audienceLabel(role, locale)).join(", ")
                  : t("list.everyone")
              }`}
            </Span>
          ) : null,
        )}
    </Div>
  );
}

export function ApprovedModels(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const { push } = useWidgetNavigation();
  const save = useApiMutation(endpoints.PATCH, logger, user);
  const [edited, setEdited] = useState<Draft>();
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const stored = useMemo(() => value && savedDraft(value), [value]);

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (!value || !stored) {
    return <LoadingBlock />;
  }
  if (responseOnly) {
    return <ApprovedModelsText value={value} t={t} />;
  }

  const draft = edited ?? stored;
  const change = (part: Partial<Draft>): void => {
    setSaved(false);
    setError(undefined);
    setEdited({ ...draft, ...part });
  };
  const openProviders = (): void => {
    void (async (): Promise<void> => {
      const providers = await import("../../ai-providers/definition");
      push(providers.default.GET);
    })();
  };
  const submit = (): void => {
    void (async (): Promise<void> => {
      setError(undefined);
      const result = await save.mutateAsync({
        requestData: {
          onlyApproved: draft.restricted,
          approved: draft.restricted
            ? Object.entries(draft.approved).map(([id, roles]) => ({
                id,
                roles,
              }))
            : undefined,
          defaults: Object.fromEntries(
            Object.entries(draft.defaults).map(([kind, id]) => [
              kind,
              isOpen(value, draft, id) ? id : null,
            ]),
          ),
          expectedRevision: value.revision,
        },
      });
      if (!result.success) {
        setError(result.message);
        return;
      }
      agentAvailabilityStore.setState({ savedModels: result.data.decisions });
      await apiClient.refetchEndpointVariants(endpoints.GET, logger);
      setEdited(undefined);
      setSaved(true);
    })();
  };

  const chatStarts = isOpen(value, draft, startingModel(value, draft, "chat"));
  // The step that ends it: choose one of the models open to everybody, or open one.
  const chatProblem = chatStarts
    ? undefined
    : t(
        value.models.some(
          ({ kind, ids, providers }) =>
            kind === "chat" &&
            providers.length > 0 &&
            isOpen(value, draft, ids[0]),
        )
          ? "errors.chatDefaultNeeded"
          : "errors.chatApprovalNeeded",
      );
  const nothingRuns = value.models.every(
    ({ providers }) => providers.length === 0,
  );
  return (
    // The page scrolls, not the shell: the save bar stays in view.
    <WidgetShell layout="page" scroll={false}>
      <WidgetHeader size="page" title={t("title")} />
      {nothingRuns ? (
        <EmptyBlock
          size="page"
          title={t("list.nothingRuns")}
          message={t("list.nothingRunsHint")}
          action={{ label: t("list.connect"), onClick: openProviders }}
        />
      ) : (
        <>
          <ScopeChoice
            restricted={draft.restricted}
            onChange={(restricted) => change({ restricted })}
            t={t}
          />
          <DefaultModels
            value={value}
            draft={draft}
            // The save bar says it as soon as there is something to save.
            problem={edited ? undefined : chatProblem}
            onChange={(kind, modelId) =>
              change({ defaults: { ...draft.defaults, [kind]: modelId } })
            }
            t={t}
          />
          {draft.restricted && (
            <ModelList
              models={value.models}
              audiences={value.audiences}
              approved={draft.approved}
              onChange={(approved) => change({ approved })}
              t={t}
            />
          )}
        </>
      )}
      {(edited || error || saved) && (
        <Div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t bg-background py-3">
          <P
            className={
              error || !chatStarts
                ? "min-w-0 flex-1 basis-full text-sm @lg:basis-48 text-destructive"
                : "min-w-0 flex-1 basis-full text-sm @lg:basis-48 text-muted-foreground"
            }
            role={error ? "alert" : "status"}
          >
            {error ?? chatProblem ?? t(edited ? "unsaved" : "saved")}
          </P>
          {edited && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={save.isPending}
                onClick={() => {
                  setEdited(undefined);
                  setError(undefined);
                }}
              >
                {t("save.discard")}
              </Button>
              <Button
                type="button"
                disabled={save.isPending || !chatStarts}
                onClick={submit}
              >
                {t("save.submit")}
              </Button>
            </>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
ApprovedModels.cliWidget = true;
