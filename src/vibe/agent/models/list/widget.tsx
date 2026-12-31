"use client";

import { UserRole } from "next-vibe/identity/roles/enum";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Music } from "next-vibe/ui/components/icons/Music";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Video } from "next-vibe/ui/components/icons/Video";
import { Wrench } from "next-vibe/ui/components/icons/Wrench";
import { Input } from "next-vibe/ui/components/input";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpoint,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useAddressTab } from "next-vibe/unified-ui/hooks/use-address-state";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { CONTENT_DISPLAY } from "../../skills/enum";
import { scopedTranslation as accessTranslation } from "../access/i18n";
import { ModelUtility } from "../enum";
import { scopedTranslation as modelsScopedTranslation } from "../i18n";
import { formatContextWindow } from "../limits/context-window";
import { modelProviders, OWN_SERVER_MODEL_PROVIDER } from "../models";
import { ModelCreditDisplay } from "../widget/model-credit-display";
import type definition from "./definition";
import type { ModelListItem } from "./definition";
import { scopedTranslation } from "./i18n";

// ── Labels and colors ─────────────────────────────────────────────────────────

type ListT = ReturnType<typeof scopedTranslation.scopedT>["t"];
type ModelsT = ReturnType<typeof modelsScopedTranslation.scopedT>["t"];

const TYPE_ORDER = ["text", "image", "video", "audio"] as const;
type ModelTypeKey = (typeof TYPE_ORDER)[number];
type ModelFilters = typeof definition.GET.types.RequestOutput;

const TYPE_ICONS: Record<ModelTypeKey, typeof MessageSquare> = {
  text: MessageSquare,
  image: ImageIcon,
  video: Video,
  audio: Music,
};

const TYPE_LABELS = {
  text: "enums.modelType.text",
  image: "enums.modelType.image",
  video: "enums.modelType.video",
  audio: "enums.modelType.audio",
} as const;

const INTELLIGENCE_LABELS: Partial<
  Record<
    string,
    | "enums.intelligence.quick"
    | "enums.intelligence.smart"
    | "enums.intelligence.brilliant"
  >
> = {
  quick: "enums.intelligence.quick",
  smart: "enums.intelligence.smart",
  brilliant: "enums.intelligence.brilliant",
};

const CONTENT_LABELS: Partial<
  Record<
    string,
    | "enums.content.mainstream"
    | "enums.content.open"
    | "enums.content.uncensored"
  >
> = {
  mainstream: "enums.content.mainstream",
  open: "enums.content.open",
  uncensored: "enums.content.uncensored",
};

/** Content level is a property, not a problem: no red. */
const CONTENT_VARIANT: Partial<Record<string, StatusPillVariant>> = {
  mainstream: "muted",
  open: "info",
  uncensored: "warning",
};

const UTILITY_KEYS = Object.values(ModelUtility);

function utilityLabel(utility: string, tModels: ModelsT): string {
  const key = UTILITY_KEYS.find((k) => k.endsWith(`.${utility}`));
  return key ? tModels(key) : utility;
}

const MAX_TAGS = 3;

// ── Model Card ────────────────────────────────────────────────────────────────

function ModelCard({
  model,
  voices,
  locale,
  t,
  tModels,
  onClick,
}: {
  model: ModelListItem;
  /** More than one: the card stands for their engine. */
  voices: ModelListItem[];
  locale: Parameters<typeof ModelCreditDisplay>[0]["locale"];
  t: ListT;
  tModels: ModelsT;
  onClick?: () => void;
}): JSX.Element {
  const [voicesShown, setVoicesShown] = useState(false);
  const engine = voices.length > 1 ? model.engine : undefined;
  const intelligenceKey = INTELLIGENCE_LABELS[model.intelligence];
  const contentKey = CONTENT_LABELS[model.content];
  const context =
    model.contextWindow && model.contextWindow > 0
      ? formatContextWindow(model.contextWindow, locale)
      : null;
  // The content level already shows as a pill; don't repeat it as a tag.
  const tags = model.utilities.filter(
    (u) => u !== model.content && u !== model.intelligence,
  );

  return (
    <Div
      className={`flex min-w-0 flex-col gap-2.5 rounded-lg border bg-card p-4 transition-colors${onClick ? " cursor-pointer hover:bg-muted/40" : ""}`}
      onClick={onClick}
    >
      <Div className="min-w-0">
        <Div
          className="truncate text-sm font-semibold"
          title={engine ?? `${model.name} (${model.id})`}
        >
          {engine ?? model.name}
        </Div>
        <Div className="truncate text-sm text-muted-foreground">
          {`${model.provider} · ${intelligenceKey ? t(intelligenceKey) : model.intelligence}`}
        </Div>
      </Div>

      <Div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <StatusPill
          status={model.content}
          label={contentKey ? t(contentKey) : model.content}
          variant={CONTENT_VARIANT[model.content] ?? "muted"}
        />
        {context && (
          <Span className="text-xs text-muted-foreground">
            {t("get.browser.context", { size: context })}
          </Span>
        )}
        {model.supportsTools && (
          <Span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Wrench className="h-3 w-3" />
            {t("get.browser.toolCalls")}
          </Span>
        )}
      </Div>

      {tags.length > 0 && (
        <Div className="flex flex-wrap gap-1">
          {tags.slice(0, MAX_TAGS).map((u) => (
            <Badge
              key={u}
              variant="outline"
              className="h-5 px-1.5 text-xs font-normal text-muted-foreground"
            >
              {utilityLabel(u, tModels)}
            </Badge>
          ))}
          {tags.length > MAX_TAGS && (
            <Span
              className="self-center text-xs text-muted-foreground"
              title={tags
                .slice(MAX_TAGS)
                .map((u) => utilityLabel(u, tModels))
                .join(", ")}
            >
              +{String(tags.length - MAX_TAGS)}
            </Span>
          )}
        </Div>
      )}

      {engine && voicesShown && (
        <Div className="text-xs text-muted-foreground wrap-anywhere">
          {voices.map(({ name }) => name).join(", ")}
        </Div>
      )}

      <Div className="mt-auto flex min-w-0 flex-wrap items-center justify-between gap-3 pt-1">
        {engine ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={voicesShown}
            onClick={() => setVoicesShown(!voicesShown)}
          >
            {t("get.browser.voices", { count: voices.length })}
          </Button>
        ) : (
          <Span />
        )}
        <Div className="shrink-0">
          <ModelCreditDisplay
            modelId={model.id}
            variant="badge"
            badgeVariant="outline"
            locale={locale}
          />
        </Div>
      </Div>
    </Div>
  );
}

interface CatalogCard {
  model: ModelListItem;
  voices: ModelListItem[];
}

const OWN_SERVER_NAME = modelProviders[OWN_SERVER_MODEL_PROVIDER].name;

const CAPABLE_FIRST = ["brilliant", "smart", "quick"];

/** One card per voice engine, own servers first, then the most capable. */
function catalogCards(models: ModelListItem[]): CatalogCard[] {
  const cards = new Map<string, CatalogCard>();
  for (const model of models) {
    const key = model.engine ? `engine:${model.engine}` : model.id;
    const card = cards.get(key);
    if (card) {
      card.voices.push(model);
    } else {
      cards.set(key, { model, voices: [model] });
    }
  }
  const isOwn = ({ model }: CatalogCard): number =>
    Number(model.provider === OWN_SERVER_NAME);
  return [...cards.values()].toSorted(
    (a, b) =>
      isOwn(b) - isOwn(a) ||
      CAPABLE_FIRST.indexOf(a.model.intelligence) -
        CAPABLE_FIRST.indexOf(b.model.intelligence) ||
      a.model.provider.localeCompare(b.model.provider) ||
      a.model.name.localeCompare(b.model.name),
  );
}

// ── Model Grid ────────────────────────────────────────────────────────────────

function ModelGrid({
  cards,
  t,
  tModels,
  locale,
  hint,
  onPick,
  onClear,
}: {
  cards: CatalogCard[];
  t: ListT;
  tModels: ModelsT;
  locale: Parameters<typeof ModelCreditDisplay>[0]["locale"];
  /** Why the search found nothing and what to try. */
  hint?: string;
  onPick?: (model: ModelListItem) => void;
  onClear?: () => void;
}): JSX.Element {
  if (cards.length === 0) {
    return (
      <EmptyBlock
        icon={<Search className="h-6 w-6" />}
        title={t("get.browser.emptyTitle")}
        message={hint ?? t("get.browser.emptyHint")}
        action={
          onClear
            ? {
                label: t("get.browser.clearFilters"),
                onClick: onClear,
                variant: "outline",
              }
            : undefined
        }
      />
    );
  }
  return (
    <Div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {cards.map(({ model, voices }) => (
        <ModelCard
          key={model.id}
          model={model}
          voices={voices}
          locale={locale}
          t={t}
          tModels={tModels}
          onClick={onPick ? (): void => onPick(model) : undefined}
        />
      ))}
    </Div>
  );
}

function ModelGridSkeleton(): JSX.Element {
  return (
    <Div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Div
          key={i}
          className="flex flex-col gap-3 rounded-lg border bg-card p-4"
        >
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-5 w-24" />
        </Div>
      ))}
    </Div>
  );
}

// ── Main Widget ───────────────────────────────────────────────────────────────

interface ModelsListWidgetProps {
  field: (typeof definition.GET)["fields"];
}

/** Server-side filters (the request form). Applies on change, no submit button. */
function ModelsListFilters({
  fields: children,
}: {
  fields: ModelsListWidgetProps["field"]["children"];
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
      <Div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
        <Div className="col-span-2 @4xl:col-span-1">
          <TextFieldWidget fieldName="query" field={children.query} />
        </Div>
        <SelectFieldWidget fieldName="inputType" field={children.inputType} />
        <SelectFieldWidget
          fieldName="contentLevel"
          field={children.contentLevel}
        />
        <SelectFieldWidget
          fieldName="intelligence"
          field={children.intelligence}
        />
      </Div>
      <FormAlertWidget field={{}} />
    </Div>
  );
}

export function ModelsListWidget({
  field,
}: ModelsListWidgetProps): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tModels } = modelsScopedTranslation.scopedT(locale);
  const initialData = useWidgetValue<typeof definition.GET>();
  const endpoint = useWidgetEndpoint<typeof definition.GET>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const form = useWidgetForm<typeof definition.GET>();
  const onPick = usePickerCallback<ModelListItem>();
  const isPickerMode = !!onPick;
  const responseOnly = useWidgetResponseOnly();
  const canFilter = !isPickerMode && !responseOnly;
  const { push } = useWidgetNavigation();
  const { t: tAccess } = accessTranslation.scopedT(locale);
  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const openApproved = async (): Promise<void> => {
    const { default: access } = await import("../access/definition");
    push(access.GET);
  };

  const [localQuery, setLocalQuery] = useState("");
  const [activeContent, setActiveContent] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<ModelFilters>();
  const scheduledFilters = useRef<string | undefined>(undefined);
  const query = form?.watch("query");
  const modelType = form?.watch("modelType");
  const inputType = form?.watch("inputType");
  const contentLevel = form?.watch("contentLevel");
  const intelligence = form?.watch("intelligence");

  useEffect((): (() => void) | undefined => {
    const parsed = endpoint.requestSchema.safeParse({
      query,
      modelType,
      inputType,
      contentLevel,
      intelligence,
    });
    if (!canFilter || !parsed.success) {
      return undefined;
    }
    const key = JSON.stringify(parsed.data);
    if (scheduledFilters.current === undefined) {
      scheduledFilters.current = key;
      return undefined;
    }
    if (scheduledFilters.current === key) {
      return undefined;
    }
    const timer = setTimeout((): void => {
      scheduledFilters.current = key;
      setAppliedFilters(parsed.data);
    }, 300);
    return (): void => clearTimeout(timer);
  }, [
    canFilter,
    contentLevel,
    endpoint.requestSchema,
    inputType,
    intelligence,
    modelType,
    query,
  ]);

  const filteredRead = useApiQuery({
    endpoint,
    requestData: appliedFilters ?? {},
    options: {
      enabled: canFilter && appliedFilters !== undefined,
      queryKey: JSON.stringify([
        "model-catalog-filter",
        user.isPublic ? user.leadId : user.id,
        locale,
        appliedFilters,
      ]),
    },
    logger,
    user,
  });
  // A chat tool card hands this widget its stored result without parsing it:
  // a task envelope or an older stored shape has no model list (prod
  // K1YUq9xfZPvuz8WD crashed on `models.some`). Render those as not loaded.
  const loaded = appliedFilters ? filteredRead.data : initialData;
  const value = loaded && Array.isArray(loaded.models) ? loaded : undefined;
  const types = value
    ? TYPE_ORDER.filter((type) => value.models.some((m) => m.type === type))
    : [];
  const [tab, openTab] = useAddressTab(types, types[0] ?? "text");

  const filtered = useMemo(() => {
    if (!value) {
      return [];
    }
    let models = value.models;
    if (activeContent) {
      models = models.filter((m) => m.content === activeContent);
    }
    if (localQuery.trim()) {
      const q = localQuery.toLowerCase();
      models = models.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.provider.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          m.utilities.some((u) => u.toLowerCase().includes(q)) ||
          m.content.includes(q) ||
          m.intelligence.includes(q),
      );
    }
    return models;
  }, [value, localQuery, activeContent]);

  const hasServerFilters = Boolean(
    query || modelType || inputType || contentLevel || intelligence,
  );
  const clearServerFilters = (): void => {
    form?.reset({});
  };

  // Picker mode: instant local search + content filter over the loaded list.
  if (isPickerMode) {
    if (!value) {
      return <ModelGridSkeleton />;
    }
    const contentLevels = [...new Set(value.models.map((m) => m.content))];
    return (
      <Div className="@container flex flex-col gap-3">
        <Div className="flex flex-col gap-2">
          <Div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-8"
              placeholder={t("get.fields.query.placeholder")}
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
              }}
            />
          </Div>
          {contentLevels.length > 1 && (
            <Div className="flex flex-wrap gap-1">
              <Button
                variant={activeContent === null ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => {
                  setActiveContent(null);
                }}
              >
                {t("get.browser.allLabel")}
              </Button>
              {contentLevels.map((level) => {
                const tier = CONTENT_DISPLAY.find((d) =>
                  d.value.endsWith(`.${level}`),
                );
                return (
                  <Button
                    key={level}
                    variant={activeContent === level ? "default" : "outline"}
                    size="sm"
                    className="h-7 text-xs"
                    title={tier?.help ? tModels(tier.help) : undefined}
                    onClick={() => {
                      setActiveContent(activeContent === level ? null : level);
                    }}
                  >
                    {tier ? tModels(tier.label) : level}
                  </Button>
                );
              })}
            </Div>
          )}
        </Div>
        <ModelGrid
          cards={filtered.map((model) => ({ model, voices: [model] }))}
          t={t}
          tModels={tModels}
          locale={locale}
          onPick={onPick}
          onClear={() => {
            setLocalQuery("");
            setActiveContent(null);
          }}
        />
      </Div>
    );
  }

  const cards = catalogCards(value?.models ?? []);
  const cardsOf = (type: ModelTypeKey): CatalogCard[] =>
    cards.filter(({ model }) => model.type === type);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={t(
          isAdmin ? "get.browser.adminSubtitle" : "get.browser.subtitle",
        )}
        actions={
          isAdmin && !responseOnly ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void openApproved()}
            >
              {tAccess("title")}
            </Button>
          ) : undefined
        }
      />
      <ModelsListFilters fields={field.children} />

      {appliedFilters && filteredRead.error ? (
        <EmptyBlock
          title={t("get.errors.server.title")}
          message={filteredRead.error.message}
        />
      ) : !value ? (
        <ModelGridSkeleton />
      ) : types.length === 0 ? (
        <ModelGrid
          cards={[]}
          hint={value.hint}
          t={t}
          tModels={tModels}
          locale={locale}
          onClear={hasServerFilters ? clearServerFilters : undefined}
        />
      ) : (
        <Tabs
          value={tab}
          onValueChange={openTab}
          className="flex flex-col gap-3"
        >
          <Div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <Div className="-mx-1 min-w-0 max-w-full overflow-x-auto px-1">
              <TabsList>
                {types.map((type) => {
                  const TypeIcon = TYPE_ICONS[type];
                  const count = cardsOf(type).length;
                  return (
                    <TabsTrigger
                      key={type}
                      value={type}
                      className="gap-1 px-3 sm:gap-1.5 sm:px-4"
                    >
                      <TypeIcon className="hidden h-4 w-4 sm:block" />
                      {t(TYPE_LABELS[type])}
                      <Span className="tabular-nums text-xs opacity-70">
                        {String(count)}
                      </Span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Div>
            {hasServerFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearServerFilters}
              >
                {t("get.browser.clearFilters")}
              </Button>
            )}
          </Div>
          {types.map((type) => (
            <TabsContent key={type} value={type} className="mt-0">
              <ModelGrid
                cards={cardsOf(type)}
                t={t}
                tModels={tModels}
                locale={locale}
              />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </WidgetShell>
  );
}

// Alias so lazyWidget factory (and definition.ts) resolves the right export
export { ModelsListWidget as ModelsListContainer };
