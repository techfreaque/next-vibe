"use client";

/**
 * The model picker of the chat for coding work: own subscriptions and saved
 * favorites stand above the models that are paid with credits.
 */
import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import {
  type JSX,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  type ChatModelId,
  getChatModelById,
  isChatModelId,
} from "../../ai-stream/models";
import { codingOptionsOf } from "../../ai-stream/run/coding-options";
import {
  subscriptionModel,
  subscriptionOfModel,
} from "../../ai-stream/run/subscription";
import { useProviderAvailability } from "../../availability/env-availability-store";
import { ModelUtility } from "../../models/enum";
import { isModelProviderAvailable } from "../../models/models";
import {
  ModelSelector,
  type ModelSelectorProps,
} from "../../models/widget/model-selector";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import type {
  CodingQuota,
  CodingSubscription,
} from "../../skills/favorites/coding-agent/definition";
import { scopedTranslation as codingAgentTranslation } from "../../skills/favorites/coding-agent/i18n";
import { SUBSCRIPTION_PROGRAMS } from "../../skills/favorites/coding-agent/programs";
import type { FavoriteCard } from "../../skills/favorites/definition";
import { scopedTranslation as favoritesTranslation } from "../../skills/favorites/i18n";
import { getVariantLabel } from "../../skills/favorites/variant-label";
import { CodingAgentOptions } from "./coding-agent-options";
import { CodingAgentPays, Facts } from "./coding-agent-pays";
import {
  type CodingAgentChoice,
  type CodingAgentPreference,
  readCodingAgentPreference,
} from "./coding-agent-preference";
import { scopedTranslation } from "./i18n";
import {
  type CodingAgentData,
  codingModelName,
  isNearlyUsedUp,
  quotaOfModel,
  quotaText,
} from "./use-coding-agent";

/** Hard work first: the smartest models lead, and of those the cheapest. */
const CODING_SORT: ModelSelectorProps["defaultSort"] = {
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

/** One thing to pick, with the look of a row in the chat's list. */
function PickRow({
  icon,
  title,
  subtitle,
  selected,
  disabled,
  onPick,
  usedUp = false,
}: {
  icon: IconKey;
  title: string;
  subtitle?: ReactNode;
  selected: boolean;
  /** Its quota is empty: it can be picked, for when the quota is back. */
  usedUp?: boolean;
  disabled: boolean;
  onPick: () => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-current={selected ? "true" : undefined}
      disabled={disabled}
      onClick={onPick}
      className={cn(
        "h-auto min-h-11 w-full justify-start gap-2.5 whitespace-normal rounded-lg px-2 py-1.5 text-left font-normal",
        selected && "bg-primary/[0.08] hover:bg-primary/[0.08]",
        usedUp && !selected && "opacity-60",
      )}
    >
      <Icon
        icon={icon}
        className={cn(
          "h-4 w-4 shrink-0",
          selected ? "text-primary" : "text-muted-foreground",
        )}
      />
      <Span className="flex min-w-0 flex-1 flex-col">
        <Span
          className={cn(
            "break-words text-sm font-medium leading-tight",
            selected && "text-primary",
          )}
        >
          {title}
        </Span>
        {subtitle && (
          <Span className="break-words text-xs leading-tight text-muted-foreground">
            {subtitle}
          </Span>
        )}
      </Span>
      {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
    </Button>
  );
}

/** What a quota has left, in the warning colour once it is nearly empty. */
function QuotaLeft({ quota }: { quota: CodingQuota | null }): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Span className={cn(isNearlyUsedUp(quota) && "text-warning")}>
      {quotaText(quota, locale, t)}
    </Span>
  );
}

/** A card of the chat's list: who it is on top, the rows below. */
function PickCard({
  icon,
  title,
  subtitle,
  action,
  active = false,
  children,
}: {
  icon: IconKey;
  title: string;
  subtitle: ReactNode;
  action?: ReactNode;
  active?: boolean;
  children?: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "rounded-xl border bg-card",
        active ? "border-primary/40" : "border-border",
      )}
    >
      <Div
        className={cn(
          "flex items-center gap-3 px-3 pt-3",
          children ? "pb-1" : "pb-3",
        )}
      >
        <Div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            active
              ? "bg-primary text-primary-foreground"
              : "bg-primary/10 text-primary",
          )}
        >
          <Icon icon={icon} className="h-[18px] w-[18px]" />
        </Div>
        <Div className="flex min-w-0 flex-1 flex-col">
          <Span className="text-sm font-semibold leading-tight">{title}</Span>
          <Span className="break-words text-xs leading-snug text-muted-foreground">
            {subtitle}
          </Span>
        </Div>
        {action}
      </Div>
      {children && (
        <Div className="flex flex-col gap-0.5 pb-2 pl-[52px] pr-1.5">
          {children}
        </Div>
      )}
    </Div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-2">
      <Span className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </Span>
      {children}
    </Div>
  );
}

export function CodingAgentPicker({
  data,
  onDone,
}: {
  data: CodingAgentData;
  onDone: () => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const availability = useProviderAvailability();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tAgent } = codingAgentTranslation.scopedT(locale);
  const { t: tFavorites } = favoritesTranslation.scopedT(locale);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    view,
    preference,
    favorites,
    subscriptions,
    suggestedFolder,
    defaultModelId,
    paidBy,
  } = data;
  const choice = readCodingAgentPreference(preference);
  const usesDefault = !choice.favoriteId && !choice.model && !choice.provider;
  const pickedModel =
    !choice.favoriteId && !usesDefault ? (view?.modelId ?? null) : null;

  const save = async (next: CodingAgentPreference): Promise<boolean> => {
    setSaving(true);
    const message = await data.save(next);
    setSaving(false);
    setError(message);
    return message === null;
  };
  const pick = async (next: CodingAgentPreference): Promise<void> => {
    if (await save(next)) {
      onDone();
    }
  };
  /** Keeps what the new model can do too, and gives a new agent its folder. */
  const pickModel = (modelId: ChatModelId): void => {
    const { hasFolder, sandboxes, efforts } = codingOptionsOf(modelId);
    const effort = efforts.find((item) => item === choice.effort);
    const sandbox =
      sandboxes.find((item) => item === choice.sandbox) ??
      sandboxes.find((item) => item === "workspace-write");
    const cwd = hasFolder ? (choice.cwd ?? suggestedFolder) : undefined;
    void pick({
      model: modelId,
      ...(cwd && { cwd }),
      ...(sandbox && { sandbox }),
      ...(effort && { effort }),
    });
  };

  const open = (target: "accounts" | "signIn", provider?: string): void => {
    void (async (): Promise<void> => {
      const { default: accounts } =
        await import("../../ai-providers/accounts/definition");
      if (target === "accounts") {
        push(accounts.GET);
      } else {
        const found = subscriptions?.find((item) => item.provider === provider);
        push(accounts.POST, { data: { provider: found?.provider } });
      }
    })();
  };

  const options =
    view?.modelId && !usesDefault ? (
      <CodingAgentOptions
        key={view.modelId}
        modelId={view.modelId}
        choice={
          choice.favoriteId
            ? { ...choice, favoriteId: choice.favoriteId }
            : { ...choice, model: view.modelId }
        }
        fromFavorite={Boolean(choice.favoriteId)}
        disabled={saving}
        onChange={(next: CodingAgentChoice) => void save(next)}
      />
    ) : null;

  /** Two that read the same are one choice: the picked one, or the first. */
  const favoriteKey = (favorite: FavoriteCard): string =>
    `${getVariantLabel(favorite, locale)}|${favorite.modelId}`;
  const picked = favorites.find(({ id }) => id === choice.favoriteId);
  const shownFavorites = favorites.filter(
    (favorite, index) =>
      favorite === picked ||
      ((!picked || favoriteKey(favorite) !== favoriteKey(picked)) &&
        favorites.findIndex(
          (other) => favoriteKey(other) === favoriteKey(favorite),
        ) === index),
  );
  /** The choice stands on top, unless its subscription card shows it there. */
  const current =
    view?.modelId &&
    view.icon &&
    !(pickedModel && subscriptionOfModel(pickedModel))
      ? {
          modelId: view.modelId,
          icon: view.icon,
          title: usesDefault
            ? t("post.codingAgent.skillDefault")
            : (view.title ?? codingModelName(view.modelId)),
        }
      : null;
  /** The model, unless the title says it already, and what pays for it. */
  const modelLine = (modelId: ChatModelId, title: string): JSX.Element => {
    const model = codingModelName(modelId);
    return (
      <>
        {model !== title && `${model} · `}
        <CodingAgentPays modelId={modelId} data={data} brief />
      </>
    );
  };

  const subscriptionCard = (
    item: CodingSubscription,
    query: string,
  ): JSX.Element | null => {
    const { provider, installed, signedIn, models, accounts } = item;
    const name = tAgent(`subscriptions.${provider}.name`);
    const defaultId = subscriptionModel(provider)?.id;
    const cardIcon: IconKey = defaultId
      ? getChatModelById(defaultId).icon
      : "terminal";
    const nameMatches = name.toLowerCase().includes(query);
    const found = models
      .filter(
        ({ id }) =>
          nameMatches || codingModelName(id).toLowerCase().includes(query),
      )
      .toSorted(
        (a, b) =>
          Number(b.id === pickedModel) - Number(a.id === pickedModel) ||
          codingModelName(a.id).localeCompare(codingModelName(b.id), locale, {
            numeric: true,
          }),
      );
    if (found.length === 0) {
      return null;
    }
    const active = models.some(({ id }) => id === pickedModel);
    if (!signedIn) {
      return (
        <PickCard
          key={provider}
          icon={cardIcon}
          title={name}
          active={active}
          subtitle={
            active ? (
              <Span className="text-warning">
                {t("post.codingAgent.signedOut", { name })}
              </Span>
            ) : (
              t("post.codingAgent.notConnected", {
                plan: tAgent(`subscriptions.${provider}.plan`),
              })
            )
          }
          action={
            installed ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => open("signIn", provider)}
              >
                {t("post.codingAgent.connect")}
              </Button>
            ) : (
              <Button asChild size="sm" variant="outline">
                <ExternalLink
                  href={SUBSCRIPTION_PROGRAMS[provider].url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {tAgent("setup.install", {
                    name: SUBSCRIPTION_PROGRAMS[provider].name,
                  })}
                </ExternalLink>
              </Button>
            )
          }
        />
      );
    }
    const isOpen = query !== "" || expanded === provider;
    const shown = isOpen
      ? found
      : found.filter(({ id }) => id === (active ? pickedModel : defaultId));
    const several = accounts.length > 1;
    /** Null: the models spend different quotas, so each one names its own. */
    const headQuota = defaultId ? quotaOfModel(subscriptions, defaultId) : null;
    const headText = quotaText(headQuota, locale, t);
    const sharedQuota = models.every(
      ({ quota }) => quotaText(quota, locale, t) === headText,
    )
      ? headQuota
      : null;
    return (
      <PickCard
        key={provider}
        icon={cardIcon}
        title={name}
        active={active}
        subtitle={
          several ? (
            <Span className="flex flex-col">
              {accounts.map((account) => (
                <Facts key={account.id}>
                  {account.email ?? account.id}
                  {account.signedIn
                    ? account.quota && <QuotaLeft quota={account.quota} />
                    : tAgent("state.signedOut")}
                  {account.next && t("post.codingAgent.usedNext")}
                </Facts>
              ))}
            </Span>
          ) : (
            <Facts>
              {item.email ?? tAgent("state.signedIn")}
              {sharedQuota && <QuotaLeft quota={sharedQuota} />}
            </Facts>
          )
        }
      >
        {shown.map(({ id, quota }) => {
          const selected = id === pickedModel;
          return (
            <Div key={id} className="flex flex-col">
              <PickRow
                icon={getChatModelById(id).icon}
                title={codingModelName(id)}
                subtitle={
                  // Hits stand among others: each one says what pays for it.
                  query !== "" ? (
                    <CodingAgentPays modelId={id} data={data} brief />
                  ) : quota &&
                    !sharedQuota &&
                    (!several || quotaText(quota, locale, t) !== headText) ? (
                    <QuotaLeft quota={quota} />
                  ) : undefined
                }
                selected={selected}
                usedUp={Boolean(quota?.exhaustedUntil)}
                disabled={saving}
                onPick={() => pickModel(id)}
              />
              {selected && options}
            </Div>
          );
        })}
        {query === "" && (
          <Div className="flex flex-wrap items-center justify-between gap-x-2">
            {found.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={isOpen}
                className="h-9 justify-start gap-1.5 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                onClick={() => setExpanded(isOpen ? null : provider)}
              >
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    isOpen && "rotate-180",
                  )}
                />
                {isOpen
                  ? tFavorites("get.actions.showLess")
                  : tFavorites("get.actions.showMore", {
                      count: String(found.length - shown.length),
                    })}
              </Button>
            )}
            {provider === "claude-code" && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="ml-auto mr-1.5"
                onClick={() => open("accounts")}
              >
                {t("post.codingAgent.accounts")}
              </Button>
            )}
          </Div>
        )}
      </PickCard>
    );
  };

  /** The card of the choice first, then what is ready to use. */
  const rank = ({ signedIn, models }: CodingSubscription): number =>
    Number(models.some(({ id }) => id === pickedModel)) * 2 + Number(signedIn);

  const leading = (query: string): ReactNode => {
    const cards = subscriptions
      ?.toSorted((a, b) => rank(b) - rank(a))
      .map((item) => subscriptionCard(item, query))
      .filter(Boolean);
    const defaultLabel = t("post.codingAgent.skillDefault");
    const defaultModel = defaultModelId && codingModelName(defaultModelId);
    const showDefault =
      defaultModelId &&
      `${defaultLabel} ${defaultModel}`.toLowerCase().includes(query);
    const saved = shownFavorites.flatMap((favorite) => {
      const model = favorite.modelId
        ? codingModelName(favorite.modelId)
        : favorite.modelInfo;
      const title = getVariantLabel(favorite, locale) ?? model;
      // Named after the model that is the default anyway: the row above says it.
      const isDefault =
        title === model &&
        favorite.modelId === defaultModelId &&
        favorite.id !== choice.favoriteId;
      return !isDefault && `${title} ${model}`.toLowerCase().includes(query)
        ? [{ favorite, title, model }]
        : [];
    });
    const nothing =
      query !== "" && !cards?.length && !showDefault && saved.length === 0;
    if (nothing) {
      return null;
    }
    return (
      <Div className="flex flex-col gap-4">
        {current && query === "" && (
          <PickCard
            active
            icon={current.icon}
            title={current.title}
            subtitle={modelLine(current.modelId, current.title)}
          >
            {options}
          </PickCard>
        )}
        {(cards === undefined || cards.length > 0) && (
          <Section title={t("post.codingAgent.sections.subscriptions")}>
            {cards ??
              (data.subscriptionsFailed ? (
                <Div className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
                  <Span className="text-xs text-muted-foreground">
                    {t("post.codingAgent.subscriptionsFailed")}
                  </Span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={data.reload}
                  >
                    {t("post.codingAgent.retry")}
                  </Button>
                </Div>
              ) : (
                <>
                  <Skeleton className="h-[60px] rounded-xl" />
                  <Skeleton className="h-[60px] rounded-xl" />
                </>
              ))}
          </Section>
        )}
        {(showDefault || saved.length > 0) && (
          <Section title={t("post.codingAgent.sections.favorites")}>
            <Div className="flex flex-col gap-0.5 rounded-xl border border-border bg-card p-1.5">
              {showDefault && (
                <PickRow
                  icon={getChatModelById(defaultModelId).icon}
                  title={defaultLabel}
                  subtitle={modelLine(defaultModelId, defaultLabel)}
                  selected={usesDefault}
                  disabled={saving}
                  onPick={() => void pick("next-vibe-coder")}
                />
              )}
              {saved.map(({ favorite, title, model }) => (
                <PickRow
                  key={favorite.id}
                  icon={favorite.modelIcon}
                  title={title}
                  subtitle={
                    favorite.modelId
                      ? modelLine(favorite.modelId, title)
                      : model
                  }
                  selected={favorite.id === choice.favoriteId}
                  disabled={saving}
                  onPick={() => void pick({ favoriteId: favorite.id })}
                />
              ))}
            </Div>
          </Section>
        )}
      </Div>
    );
  };

  const modelSelection = useMemo(
    (): ModelSelectorProps["modelSelection"] =>
      pickedModel
        ? {
            selectionType: ModelSelectionType.MANUAL,
            manualModelId: pickedModel,
          }
        : undefined,
    [pickedModel],
  );
  const modelFilter = useCallback<
    NonNullable<ModelSelectorProps["modelFilter"]>
  >(
    (model) =>
      isChatModelId(model.id) &&
      getChatModelById(model.id).supportsTools &&
      model.utilities.includes(ModelUtility.CODING) &&
      // On a subscription it stands in the card above.
      !paidBy(model.id) &&
      isModelProviderAvailable(model, availability),
    [availability, paidBy],
  );

  return (
    <Div className="px-3 pb-3">
      {error && (
        <Alert variant="destructive" className="mt-3">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <ModelSelector
        modelSelection={modelSelection}
        modelFilter={modelFilter}
        listOnly
        defaultSort={CODING_SORT}
        leading={leading}
        listTitle={t("post.codingAgent.sections.credits")}
        onSelect={(selection) => {
          if (
            selection &&
            "manualModelId" in selection &&
            selection.manualModelId &&
            isChatModelId(selection.manualModelId)
          ) {
            pickModel(selection.manualModelId);
          }
        }}
        locale={locale}
        user={user}
        compact
        chatOnly
      />
    </Div>
  );
}
