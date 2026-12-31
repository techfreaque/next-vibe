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
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MultiSelect } from "next-vibe/ui/components/multi-select";
import {
  RadioGroup,
  RadioGroupItem,
} from "next-vibe/ui/components/radio-group";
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
    <SectionGroup title={t("scope.title")} wrapTitle>
      <RadioGroup
        value={restricted ? "selected" : "all"}
        onValueChange={(next) => onChange(next === "selected")}
        className="gap-4"
      >
        {(["all", "selected"] as const).map((choice) => (
          <Div key={choice} className="flex items-start gap-3">
            <RadioGroupItem
              value={choice}
              id={`model-scope-${choice}`}
              className="mt-0.5 shrink-0"
            />
            <Label
              htmlFor={`model-scope-${choice}`}
              className="flex cursor-pointer flex-col gap-1 leading-snug"
            >
              <Span className="text-sm font-medium">
                {t(`scope.${choice}`)}
              </Span>
              <Span className="text-sm font-normal text-muted-foreground">
                {t(`scope.${choice}Hint`)}
              </Span>
            </Label>
          </Div>
        ))}
      </RadioGroup>
    </SectionGroup>
  );
}

function DefaultModels({
  value,
  draft,
  onChange,
  t,
}: {
  value: ApprovedModelsResponse;
  draft: Draft;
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
      ids: new Set(rows.flatMap(({ ids }) => ids)),
      options: rows.flatMap((row) =>
        (kind === "voice" ? row.ids : row.ids.slice(0, 1)).map((id) => ({
          value: id,
          label: toTranslatedKey(findModelName(id) ?? row.name),
          category: kind === "voice" ? toTranslatedKey(row.name) : undefined,
          description: toTranslatedKey(row.providers.join(", ")),
        })),
      ),
    };
  });
  return (
    <SectionGroup title={t("defaults.title")} subtitle={t("defaults.hint")}>
      <Div className="grid gap-4 @lg:grid-cols-2">
        {kinds.map(({ kind, running, ids, options }) => (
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
                running && ids.has(running.id)
                  ? t("defaults.automatic", { model: running.name })
                  : t("defaults.none")
              }
              searchPlaceholder={t("defaults.search")}
            />
            {kind === "chat" &&
              !isOpen(value, draft, startingModel(value, draft, "chat")) && (
                <P role="alert" className="text-sm text-destructive">
                  {t("errors.chatDefaultNeeded")}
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
  starting,
  onChange,
  t,
}: {
  models: Row[];
  /** The groups this installation has. */
  audiences: readonly AudienceRole[];
  approved: Draft["approved"];
  /** The models that start for people who chose none. */
  starting: ReadonlySet<string>;
  onChange: (approved: Draft["approved"]) => void;
  t: AccessT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<ApprovalKind | null>(null);
  const [approvedOnly, setApprovedOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const kinds = APPROVAL_KINDS.filter((candidate) =>
    models.some((row) => row.kind === candidate),
  );
  // What was approved when the list opened comes first and stays in place.
  const [first] = useState(() => new Set(Object.keys(approved)));
  const shown = [
    ...models.filter(({ ids }) => first.has(ids[0])),
    ...models.filter(({ ids }) => !first.has(ids[0])),
  ].filter(
    (row) =>
      (kind === null || row.kind === kind) &&
      (!approvedOnly || row.ids[0] in approved) &&
      matches(row, query.trim()),
  );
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
                      className="w-full @lg:w-64"
                      aria-label={t("list.who", { model: row.name })}
                      options={AUDIENCE_ROLES.filter(
                        (role) =>
                          audiences.includes(role) || roles.includes(role),
                      ).map((role) => ({
                        value: role,
                        label: audienceLabel(role, locale),
                      }))}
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
                  {roles &&
                    roles.length > 0 &&
                    row.ids.some((same) => starting.has(same)) && (
                      <P
                        role="alert"
                        className="basis-full text-sm text-destructive"
                      >
                        {t("defaults.limited")}
                      </P>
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

  const chatStarts = isOpen(
    value,
    draft,
    startingModel(value, draft, "chat"),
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
              starting={
                new Set(
                  value.currentDefaults.flatMap(
                    ({ kind }) => startingModel(value, draft, kind) ?? [],
                  ),
                )
              }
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
                ? "min-w-0 flex-1 basis-48 text-sm text-destructive"
                : "min-w-0 flex-1 basis-48 text-sm text-muted-foreground"
            }
            role={error ? "alert" : "status"}
          >
            {error ??
              t(
                !edited
                  ? "saved"
                  : chatStarts
                    ? "unsaved"
                    : "errors.chatDefaultNeeded",
              )}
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
