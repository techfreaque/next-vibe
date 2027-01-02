/**
 * Model Selector Component
 * Standalone, reusable model selection with CHARACTER_BASED, FILTERS, and MANUAL modes
 *
 * Accepts state from outside - can be used with any state management
 */

"use client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { ArrowUp } from "next-vibe/ui/components/icons/ArrowUp";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Ear } from "next-vibe/ui/components/icons/Ear";
import { Filter } from "next-vibe/ui/components/icons/Filter";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Video } from "next-vibe/ui/components/icons/Video";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { RangeSlider } from "next-vibe/ui/components/range-slider";
import { Span } from "next-vibe/ui/components/span";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "next-vibe/ui/components/tooltip";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { formatCreditPrice } from "@/products/credit-money";

import {
  ChatModelId,
  chatModelOptions,
  chatModelOptionsPool,
  filterChatModels,
  getBestChatModel,
  getOwnerChatPriceRoute,
} from "../../ai-stream/models";
import { scopedTranslation as streamTranslation } from "../../ai-stream/stream/i18n";
import {
  AudioVisionModelId,
  filterAudioVisionModels,
  filterImageVisionModels,
  filterVideoVisionModels,
  getBestAudioVisionModel,
  getBestImageVisionModel,
  getBestVideoVisionModel,
  ImageVisionModelId,
  VideoVisionModelId,
} from "../../ai-stream/vision-models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { useProviderAvailability } from "../../availability/env-availability-store";
import {
  filterImageGenModels,
  getBestImageGenModel,
  ImageGenModelId,
  imageGenModelOptions,
} from "../../media/image-generation/models";
import type { MediaModelSource } from "../../media/media-studio/defaults/apply";
import {
  filterMusicGenModels,
  getBestMusicGenModel,
  MusicGenModelId,
  musicGenModelOptions,
} from "../../media/music-generation/models";
import { baseSpeechLanguage } from "../../media/shared/speech-language";
import {
  filterSttModels,
  getBestSttModel,
  hasVariableSttPrice,
  SttModelId,
  sttModelOptions,
} from "../../media/speech-to-text/models";
import { supportsTtsLanguage } from "../../media/text-to-speech/language";
import {
  filterTtsModels,
  getBestTtsModel,
  TtsModelId,
  type TtsModelOption,
  ttsModelOptions,
} from "../../media/text-to-speech/models";
import {
  filterVideoGenModels,
  getBestVideoGenModel,
  VideoGenModelId,
  videoGenModelOptions,
} from "../../media/video-generation/models";
import {
  CONTENT_DISPLAY,
  INTELLIGENCE_DISPLAY,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  ModelSortFieldOptions,
  PRICE_DISPLAY,
} from "../../skills/enum";
import {
  type AnyModelOptionWithVision,
  getModelRouteLabel,
} from "../all-models";
import { CommercialUseBadge } from "../commercial-use/widget/commercial-use-label";
import type { Modality, ModelRole } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  type AnyModelId,
  type AnyModelOption,
  ApiProvider,
  apiProviderDisplayNames,
  deduplicateCheapestPerModel,
  getModelPrice,
  isLegacyModel,
  isModelProviderAvailable,
  isOwnerViewer,
  modelMeetsFilterRanges,
  modelProviders,
  type ModelType,
  ownerSubscriptionName,
  PRICE_TIER_CHEAP_MAX_CREDITS,
  PRICE_TIER_STANDARD_MAX_CREDITS,
} from "../models";
import { listedAnswerPrice, shownModelPrice } from "../pricing/answer-price";
import { formatAnswerPriceLabel } from "../pricing/price-label";
import {
  availableFreeOfferAlternatives,
  freeOfferEndedMessage,
  modelPausedMessage,
} from "../selection/model-retirement";
import type {
  AnyRoleModelSelection,
  FiltersModelSelection,
} from "../selection/selection";
import {
  ChatPriceComparisonNote,
  ModelCreditDisplay,
} from "./model-credit-display";
import {
  MODEL_KIND_PROFILES,
  type ModelFact,
  modelFactsFor,
  modelKindFromRoles,
  sortForKind,
  sttMinuteCredits,
} from "./model-kind";
import {
  ALL_VOICES,
  ModelSubtitle,
  speechLanguageName,
  VoiceFilterBar,
  type VoiceGender,
} from "./model-kind-ui";
import {
  modelIdMatchesRole,
  resolveManualPick,
  type UnservableManualPick,
  unservableManualPick,
  type UnservablePickReason,
} from "./model-lookup";
import { ContentTierHelp, ModelRowContent } from "./model-row";
import {
  CONTENT_GROUP_ORDER,
  extractSortState,
  getSecondarySortOptions,
  type ModelSortAction,
  modelSortReducer,
  type ModelSortState,
  resolveFiltersSwitchSort,
  resolveInitialModelSort,
  selectionsMatch,
  type SortDirection,
  type SortField,
  sortStatesEqual,
} from "./model-sort";
import { VoiceSampleButton } from "./voice-sample-button";

export { ContentTierHelp } from "./model-row";

let ttsRouteIndex: Map<string, TtsModelOption> | undefined;

/** Whether a voice row can read `language` (base code), multilingual voices included. */
function voiceReadsLanguage(
  model: AnyModelOptionWithVision,
  language: string,
): boolean {
  ttsRouteIndex ??= new Map(
    ttsModelOptions.map((option) => [
      `${option.id}:${option.apiProvider}`,
      option,
    ]),
  );
  const route = ttsRouteIndex.get(`${model.id}:${model.apiProvider}`);
  if (route) {
    return supportsTtsLanguage(route, language);
  }
  return (
    model.voiceMeta?.language !== undefined &&
    baseSpeechLanguage(model.voiceMeta.language) === language
  );
}

/** Combine all role-specific model options into a single flat array. */
function getAllModelOptions(): AnyModelOption[] {
  return [
    ...chatModelOptions,
    ...ttsModelOptions,
    ...sttModelOptions,
    ...imageGenModelOptions,
    ...musicGenModelOptions,
    ...videoGenModelOptions,
  ];
}

/**
 * Returns true when a ModelOption belongs to the given ModelRole.
 * Local implementation - avoids importing cross-role utility from models.ts.
 * Uses enum membership for correctness (multimodal models share structural fields).
 */
function modelMatchesRoleLocal(
  m: AnyModelOptionWithVision,
  role: ModelRole,
): boolean {
  return modelIdMatchesRole(m.id, role);
}

/**
 * Returns all UI tab types a model should appear in.
 * Local implementation - avoids importing cross-role utility from models.ts.
 * Image-gen models that also output text (multimodal, e.g. Gemini) appear in both text and image tabs.
 */
function modelOptionToTypes(m: AnyModelOptionWithVision): ModelType[] {
  if (Object.values(ImageGenModelId).some((v) => v === m.id)) {
    // Image-gen models that also output text appear in the text tab too
    if (m.outputs.includes("text")) {
      return ["text", "image"];
    }
    return ["image"];
  }
  if (
    Object.values(MusicGenModelId).some((v) => v === m.id) ||
    Object.values(TtsModelId).some((v) => v === m.id) ||
    Object.values(SttModelId).some((v) => v === m.id)
  ) {
    return ["audio"];
  }
  if (Object.values(VideoGenModelId).some((v) => v === m.id)) {
    return ["video"];
  }
  return ["text"]; // chat/llm
}

type AnyRoleSelection = AnyRoleModelSelection;

/** Dispatch to role-specific filtered model getter based on allowedRoles. */
function getFilteredModelsByRoleDispatch(
  selection: AnyRoleModelSelection | null,
  roles: ModelRole[],
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): AnyModelOptionWithVision[] {
  // Extract shared filter props - valid for all role getters regardless of manual ID
  const filters: FiltersModelSelection | null = selection
    ? {
        selectionType: ModelSelectionType.FILTERS,
        intelligenceRange: selection.intelligenceRange,
        priceRange: selection.priceRange,
        contentRange: selection.contentRange,
        sortBy: selection.sortBy,
        sortDirection: selection.sortDirection,
        sortBy2: selection.sortBy2,
        sortDirection2: selection.sortDirection2,
      }
    : null;

  const results: AnyModelOptionWithVision[] = [];
  for (const role of roles) {
    switch (role) {
      case "tts":
        results.push(...filterTtsModels(filters, user, availability));
        break;
      case "stt":
        results.push(...filterSttModels(filters, user, availability));
        break;
      case "image-gen":
        results.push(...filterImageGenModels(filters, user, availability));
        break;
      case "audio-gen":
        results.push(...filterMusicGenModels(filters, user, availability));
        break;
      case "video-gen":
        results.push(...filterVideoGenModels(filters, user, availability));
        break;
      case "llm":
        results.push(
          ...filterChatModels(
            filters ?? { selectionType: ModelSelectionType.FILTERS },
            user,
            availability,
          ),
        );
        break;
      case "image-vision":
        results.push(...filterImageVisionModels(filters, user, availability));
        break;
      case "video-vision":
        results.push(...filterVideoVisionModels(filters, user, availability));
        break;
      case "audio-vision":
        results.push(...filterAudioVisionModels(filters, user, availability));
        break;
      default:
        break;
    }
  }
  return results;
}

/** Dispatch to role-specific best model getter based on allowedRoles (first role wins). */
function getBestModelByRoleDispatch(
  selection: AnyRoleModelSelection,
  roles: ModelRole[],
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): AnyModelOptionWithVision | null {
  // A MANUAL pick is that model on one of its own servable routes, or null
  // when it cannot run in this slot. Never a filter match in its place (Max
  // 2026-12-18): the trigger then shows the pick with the reason.
  if (
    selection.selectionType === ModelSelectionType.MANUAL &&
    "manualModelId" in selection &&
    selection.manualModelId
  ) {
    return resolveManualPick(
      selection.manualModelId,
      roles,
      user,
      availability,
    );
  }

  // Extract filter props as a FiltersModelSelection for role-specific getters
  const filtersSelection: FiltersModelSelection = {
    selectionType: ModelSelectionType.FILTERS,
    intelligenceRange: selection.intelligenceRange,
    priceRange: selection.priceRange,
    contentRange: selection.contentRange,
    sortBy: selection.sortBy,
    sortDirection: selection.sortDirection,
    sortBy2: selection.sortBy2,
    sortDirection2: selection.sortDirection2,
  };
  for (const role of roles) {
    let result: AnyModelOptionWithVision | null = null;
    switch (role) {
      case "tts":
        result = getBestTtsModel(filtersSelection, user, availability);
        break;
      case "stt":
        result = getBestSttModel(filtersSelection, user, availability);
        break;
      case "image-gen":
        result = getBestImageGenModel(filtersSelection, user, availability);
        break;
      case "audio-gen":
        result = getBestMusicGenModel(filtersSelection, user, availability);
        break;
      case "video-gen":
        result = getBestVideoGenModel(filtersSelection, user, availability);
        break;
      case "llm":
        result = getBestChatModel(filtersSelection, user, availability);
        break;
      case "image-vision":
        result = getBestImageVisionModel(filtersSelection, user, availability);
        break;
      case "video-vision":
        result = getBestVideoVisionModel(filtersSelection, user, availability);
        break;
      case "audio-vision":
        result = getBestAudioVisionModel(filtersSelection, user, availability);
        break;
      default:
        break;
    }
    if (result) {
      return result;
    }
  }
  return null;
}

const MODEL_INPUT_ICONS = [
  { modality: "image", Glyph: ImageIcon, label: "selector.inputs.image" },
  { modality: "video", Glyph: Video, label: "selector.inputs.video" },
  { modality: "audio", Glyph: Ear, label: "selector.inputs.audio" },
] as const satisfies ReadonlyArray<{
  modality: Modality;
  Glyph: typeof Ear;
  label: string;
}>;

/** What a model takes besides text (images, video, audio), one icon each. */
function ModelInputIcons({
  inputs,
  t,
}: {
  inputs: readonly Modality[];
  t: ReturnType<typeof scopedTranslation.scopedT>["t"];
}): JSX.Element | null {
  const shown = MODEL_INPUT_ICONS.filter((entry) =>
    inputs.includes(entry.modality),
  );
  if (shown.length === 0) {
    return null;
  }
  return (
    <Span className="flex items-center gap-0.5 shrink-0 text-muted-foreground">
      {shown.map(({ modality, Glyph, label }) => (
        <Span key={modality} title={t(label)} ariaLabel={t(label)}>
          <Glyph className="h-3 w-3" />
        </Span>
      ))}
    </Span>
  );
}

interface ModelCardProps {
  model: AnyModelOptionWithVision;
  isBest: boolean;
  selected: boolean;
  onClick: () => void;
  dimmed?: boolean;
  disabled?: boolean;
  setupRequired?: string | null;
  /** Show API provider suffix when model name appears with multiple providers */
  providerSuffix?: string | null;
  t: ReturnType<typeof scopedTranslation.scopedT>["t"];
  locale: CountryLanguage;
  /** Optional className applied to the model name text */
  nameClassName?: string;
  /** Viewer is the metered owner: subscription routes show no credit price */
  viewerIsOwner?: boolean;
  /** Route the price describes when it is not `model` (the owner's served route) */
  priceModel?: AnyModelOptionWithVision;
  /** Kind-specific facts under the name (context, edits images, voice language) */
  facts?: readonly ModelFact[];
  /** Show which media the model reads (chat lists only) */
  showInputIcons?: boolean;
  /** Chat models: the estimate stands in the line under the name. */
  priceInSubtitle: boolean;
}

export function ModelCard({
  model,
  isBest,
  selected,
  onClick,
  dimmed = false,
  disabled = false,
  setupRequired = null,
  providerSuffix = null,
  t,
  locale,
  nameClassName,
  viewerIsOwner = false,
  priceModel,
  facts = [],
  showInputIcons = true,
  priceInSubtitle,
}: ModelCardProps): JSX.Element {
  const isUnavailable = disabled || Boolean(setupRequired);

  const card = (
    <Div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <button> cannot hold the sample and price buttons inside the card
      role="button"
      tabIndex={isUnavailable ? -1 : 0}
      onKeyDown={(event) => {
        if (
          !isUnavailable &&
          event.target === event.currentTarget &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          onClick();
        }
      }}
      onClick={isUnavailable ? undefined : onClick}
      className={cn(
        "outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "@container flex flex-wrap items-center gap-x-2.5 gap-y-1.5 p-2.5 rounded-lg border transition-all",
        !isUnavailable &&
          "cursor-pointer hover:bg-muted/50 hover:border-primary/30",
        isUnavailable && "cursor-not-allowed opacity-50",
        selected &&
          !setupRequired &&
          "bg-primary/10 border-primary/40 shadow-sm",
        dimmed && !selected && "opacity-40 hover:opacity-70",
        setupRequired && "border-dashed border-muted-foreground/30 bg-muted/20",
      )}
    >
      <ModelRowContent
        icon={model.icon}
        name={model.name}
        nameSuffix={providerSuffix}
        nameClassName={nameClassName}
        selected={selected}
        badges={
          <>
            {isBest && (
              <Badge
                variant="default"
                className="text-[9px] h-4 px-1.5 shrink-0"
              >
                {t("selector.bestForFilter")}
              </Badge>
            )}
            <CommercialUseBadge info={model.commercialUse} locale={locale} />
            {showInputIcons && <ModelInputIcons inputs={model.inputs} t={t} />}
          </>
        }
        subtitle={
          <>
            <ModelSubtitle
              maker={modelProviders[model.provider]?.name ?? model.provider}
              facts={facts}
              locale={locale}
            />
            {priceInSubtitle && !setupRequired && (
              <Span className="whitespace-nowrap">
                {
                  // oxlint-disable-next-line i18n/no-literal-string
                  " · "
                }
                <ModelCreditDisplay
                  modelId={model.id}
                  modelOption={priceModel ?? model}
                  perAnswer
                  variant="text"
                  className="text-xs text-muted-foreground"
                  locale={locale}
                  viewerIsOwner={viewerIsOwner}
                />
              </Span>
            )}
          </>
        }
        // Narrow cards (phones, the nested skill editor): price and preview
        // button move to their own line, so the name keeps the full width.
        trailingClassName={
          priceInSubtitle ? undefined : "@max-sm:basis-full @max-sm:justify-end"
        }
        trailing={
          <>
            {!isUnavailable && (
              <VoiceSampleButton voiceId={model.id} locale={locale} />
            )}
            {setupRequired ? (
              <Badge
                variant="outline"
                className="text-[9px] h-4 px-1.5 shrink-0 border-amber-400 text-amber-600"
              >
                {t("selector.setupRequired")}
              </Badge>
            ) : priceInSubtitle ? null : (
              <ModelCreditDisplay
                modelId={model.id}
                modelOption={priceModel ?? model}
                variant="badge"
                badgeVariant={selected ? "outline" : "secondary"}
                className="text-xs h-5"
                // By card width, not viewport: in the ~400 px popover the
                // dollar hint would squeeze names onto two lines.
                moneyClassName="hidden @lg:inline"
                locale={locale}
                viewerIsOwner={viewerIsOwner}
              />
            )}
            {(priceInSubtitle || (selected && !setupRequired)) && (
              <Check
                className={cn(
                  "h-4 w-4 shrink-0 text-primary",
                  (!selected || setupRequired) && "invisible",
                )}
              />
            )}
          </>
        }
      />
    </Div>
  );

  if (!setupRequired) {
    return card;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{card}</TooltipTrigger>
      <TooltipContent className="max-w-xs text-xs">
        <P className="font-semibold mb-1">
          {t("selector.providerUnconfigured")}
        </P>
        <P>{setupRequired}</P>
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Admin view: one row per model name. Each distinct model id under that name
 * (e.g. the OpenRouter id and the Claude Code id of the same model) becomes a
 * provider chip. Entries for the same id collapse - runtime routes an id to its
 * cheapest available provider, so they are not separately selectable.
 */
interface AdminModelGroup {
  key: string;
  /** Distinct ids, first (cheapest) entry per id, in list order */
  options: AnyModelOptionWithVision[];
  /** Every provider entry per id, for the chip tooltip */
  providersById: Map<string, AnyModelOptionWithVision[]>;
}

function groupModelsForAdmin(
  models: AnyModelOptionWithVision[],
): AdminModelGroup[] {
  const groups = new Map<string, AdminModelGroup>();
  for (const model of models) {
    const group = groups.get(model.name) ?? {
      key: model.name,
      options: [],
      providersById: new Map<string, AnyModelOptionWithVision[]>(),
    };
    const entries = group.providersById.get(model.id);
    if (entries) {
      entries.push(model);
    } else {
      group.providersById.set(model.id, [model]);
      group.options.push(model);
    }
    groups.set(model.name, group);
  }
  return [...groups.values()];
}

function ProviderChips({
  group,
  selectedId,
  onSelect,
  disabled,
  availability,
  user,
  locale,
  t,
}: {
  group: AdminModelGroup;
  selectedId: AnyModelId | undefined;
  onSelect: (id: AnyModelId) => void;
  disabled: boolean;
  availability: AgentEnvAvailability;
  user: JwtPayloadType;
  locale: CountryLanguage;
  t: ReturnType<typeof scopedTranslation.scopedT>["t"];
}): JSX.Element {
  return (
    <Div
      className="flex flex-wrap items-center gap-1 pl-[46px]"
      title={t("selector.providerSwitcher")}
    >
      {group.options.map((option) => {
        // Every provider serving this id (chat has a full pool; other roles
        // fall back to the entries the list already holds)
        const pooled = chatModelOptionsPool.filter((e) => e.id === option.id);
        const entries: AnyModelOptionWithVision[] =
          pooled.length > 0
            ? pooled
            : (group.providersById.get(option.id) ?? [option]);
        // Chat: the route the owner's turn runs on (server resolution)
        const routed =
          getOwnerChatPriceRoute(option.id, user, availability) ??
          entries.find((e) => isProviderAvailable(e, availability)) ??
          entries[0] ??
          option;
        const unavailable = !isProviderAvailable(routed, availability);
        const isSelected = selectedId === option.id;
        // Ids of one model often share providers (Claude Code serves both the
        // regular and the Claude Code id), so label with the id's provider set.
        const names = [
          ...new Set(
            entries.map((e) => apiProviderDisplayNames[e.apiProvider]),
          ),
        ];
        const label =
          names.length > 2
            ? `${names.slice(0, 2).join(" / ")} +${names.length - 2}`
            : names.join(" / ");
        const tooltip = entries
          .map((e) => {
            const setup = getSetupRequiredMessage(e, locale, availability);
            // Admin view only: the viewer is the metered owner.
            const price =
              ownerSubscriptionName(e) !== null
                ? t("creditDisplay.subscription.badge")
                : hasVariableSttPrice(e.id, e.apiProvider)
                  ? t("kind.price.approxPerMinute", {
                      cost: formatCreditPrice(
                        sttMinuteCredits(e) ?? getModelPrice(e),
                        locale,
                      ),
                    })
                  : pooled.length > 0 && typeof e.creditCost === "function"
                    ? // Measured prices belong to the model: compare its hosts by list.
                      formatAnswerPriceLabel(listedAnswerPrice(e), locale)
                    : t("selector.creditsExact", {
                        cost: formatCreditPrice(getModelPrice(e), locale),
                      });
            return `${apiProviderDisplayNames[e.apiProvider]}: ${price}${setup ? ` - ${setup}` : ""}`;
          })
          .join("\n");
        return (
          <Button
            key={`${option.id}:${routed.apiProvider}`}
            type="button"
            variant={isSelected ? "default" : "outline"}
            size="sm"
            title={tooltip}
            aria-pressed={isSelected}
            disabled={disabled || unavailable}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(option.id);
            }}
            className={cn(
              "h-6 gap-1 rounded-full px-2 text-xs font-medium",
              unavailable && "border-dashed",
            )}
          >
            {label}
          </Button>
        );
      })}
    </Div>
  );
}

interface RangeIndices {
  min: number;
  max: number;
}

function getIndicesFromRange<T extends string>(
  range: { min?: T; max?: T } | undefined,
  options: readonly { value: T }[],
): RangeIndices {
  if (!range) {
    return { min: 0, max: options.length - 1 };
  }

  // Handle partial ranges - if only min or max is set, use that value
  const minIndex = range.min
    ? options.findIndex((o) => o.value === range.min)
    : 0;
  const maxIndex = range.max
    ? options.findIndex((o) => o.value === range.max)
    : options.length - 1;

  return {
    min: minIndex === -1 ? 0 : minIndex,
    max: maxIndex === -1 ? options.length - 1 : maxIndex,
  };
}

function getRangeFromIndices<T extends string>(
  indices: RangeIndices,
  options: readonly { value: T }[],
): { min?: T; max?: T } {
  return {
    min: options[indices.min]?.value,
    max: options[indices.max]?.value,
  };
}

function isFullRange(indices: RangeIndices, len: number): boolean {
  return indices.min === 0 && indices.max === len - 1;
}

interface FilterChip {
  key: string;
  label: string;
  onRemove: () => void;
}

function buildFilterChips({
  filters,
  intelligenceIndices,
  contentIndices,
  priceIndices,
  sortBy,
  sortDirection,
  sortBy2,
  sortDirection2,
  t,
  handleIntelligenceChange,
  handleContentChange,
  handlePriceChange,
  onRemovePrimarySort,
  onRemoveSecondarySort,
}: {
  /** Filters this model kind offers; ranges of the others are not applied */
  filters: { intelligence: boolean; content: boolean; price: boolean };
  intelligenceIndices: RangeIndices;
  contentIndices: RangeIndices;
  priceIndices: RangeIndices;
  sortBy: SortField | undefined;
  sortDirection: SortDirection | undefined;
  sortBy2: SortField | undefined;
  sortDirection2: SortDirection | undefined;
  t: ReturnType<typeof scopedTranslation.scopedT>["t"];
  handleIntelligenceChange: (min: number, max: number) => void;
  handleContentChange: (min: number, max: number) => void;
  handlePriceChange: (min: number, max: number) => void;
  onRemovePrimarySort: () => void;
  onRemoveSecondarySort: () => void;
}): FilterChip[] {
  const chips: FilterChip[] = [];

  type ModelsT = ReturnType<typeof scopedTranslation.scopedT>["t"];
  type ModelsKey = Parameters<ModelsT>[0];
  const rangeLabel = (
    display: readonly { label: ModelsKey }[],
    indices: RangeIndices,
  ): string => {
    const minKey = display[indices.min]?.label;
    const maxKey = display[indices.max]?.label;
    const minL = minKey ? t(minKey) : "";
    const maxL = maxKey ? t(maxKey) : "";
    return indices.min === indices.max ? minL : `${minL}–${maxL}`;
  };

  if (
    filters.intelligence &&
    !isFullRange(intelligenceIndices, INTELLIGENCE_DISPLAY.length)
  ) {
    chips.push({
      key: "intelligence",
      label: rangeLabel(INTELLIGENCE_DISPLAY, intelligenceIndices),
      onRemove: () =>
        handleIntelligenceChange(0, INTELLIGENCE_DISPLAY.length - 1),
    });
  }
  if (filters.content && !isFullRange(contentIndices, CONTENT_DISPLAY.length)) {
    chips.push({
      key: "content",
      label: rangeLabel(CONTENT_DISPLAY, contentIndices),
      onRemove: () => handleContentChange(0, CONTENT_DISPLAY.length - 1),
    });
  }
  if (filters.price && !isFullRange(priceIndices, PRICE_DISPLAY.length)) {
    chips.push({
      key: "price",
      label: rangeLabel(PRICE_DISPLAY, priceIndices),
      onRemove: () => handlePriceChange(0, PRICE_DISPLAY.length - 1),
    });
  }
  if (sortBy) {
    const dir = sortDirection === ModelSortDirection.ASC ? "↑" : "↓";
    chips.push({
      key: "sort",
      label: `${dir} ${t(sortBy)}`,
      onRemove: onRemovePrimarySort,
    });
  }
  if (sortBy2) {
    const dir2 = sortDirection2 === ModelSortDirection.ASC ? "↑" : "↓";
    chips.push({
      key: "sort2",
      label: `${t("selector.sortThen")} ${dir2} ${t(sortBy2)}`,
      onRemove: onRemoveSecondarySort,
    });
  }
  return chips;
}

/**
 * Standalone Model Selector Component
 */
export interface ModelSelectorProps {
  /**
   * Current model selection
   */
  modelSelection: AnyRoleModelSelection | undefined;

  /**
   * Callback when selection changes (optional for read-only mode)
   */
  onChange?: (selection: AnyRoleModelSelection | null) => void;

  /**
   * Callback fired only when the user explicitly clicks a model row to confirm selection.
   * Receives the confirmed value so callers can apply isDefault checks and close the panel.
   * Unlike onChange which fires on every tab/filter change.
   */
  onSelect?: (value: AnyRoleModelSelection | null) => void | Promise<void>;

  /**
   * Skill's model selection (optional, for CHARACTER_BASED mode)
   */
  characterModelSelection?: AnyRoleSelection | undefined;

  /** Where `characterModelSelection` comes from; the skill when left out. */
  inheritedFrom?: Exclude<MediaModelSource, "favorite">;

  /**
   * Read-only mode - disables all interactions
   */
  readOnly?: boolean;

  /**
   * User's locale for currency formatting
   */
  locale: CountryLanguage;

  /**
   * User payload for admin-only model filtering
   */
  user: JwtPayloadType;

  /**
   * Compact mode - removes outer border/padding and hides type tabs.
   * Use in onboarding or embedded contexts where double-border is undesirable.
   */
  compact?: boolean;

  /**
   * Chat-only mode - restricts model selector to LLM (text) models only.
   * Hides Image/Audio type tabs. Use when selecting a chat LLM, not a media model.
   */
  chatOnly?: boolean;

  /**
   * The selector configures a NEW selection (create favorite, new skill
   * variant): leaving skill-based mode for Filter-Based starts from
   * DEFAULT_MODEL_SORT instead of the skill's own sort order
   * (see resolveFiltersSwitchSort).
   */
  newSelection?: boolean;

  /**
   * When set, show only models whose modelRole is in this array (bypasses LLM hard-filter).
   * Use for TTS, STT, image-gen, music-gen, vision-bridge selectors.
   * When undefined, defaults to LLM-only behavior.
   */
  allowedRoles?: ModelRole[];

  /**
   * When set, only show models whose `inputs` array includes ALL of these modalities.
   * Use for vision-bridge (requiredInputs={["image"]}) to filter LLMs to vision-capable ones.
   */
  requiredInputs?: Modality[];

  /** Leaves out models that cannot do the job of the caller. Must be stable. */
  modelFilter?: (model: AnyModelOptionWithVision) => boolean;

  /**
   * Picks one model from the list: no modes and no preview card, and the
   * search stays in view while the list scrolls.
   */
  listOnly?: boolean;

  /** Rows of the caller above the models. Gets the search, null: no match. */
  leading?: (query: string) => ReactNode;

  /** Heading of the models, where rows of the caller stand above them. */
  listTitle?: string;

  /** Order of the list where the selection holds none. */
  defaultSort?: ModelSortState;
}

/** Returns true if the model's provider is available given current env */
function isProviderAvailable(
  model: AnyModelOptionWithVision,
  availability: AgentEnvAvailability,
): boolean {
  return isModelProviderAvailable(model, availability);
}

/** Map ApiProvider to the availability key */
function getSetupRequiredMessage(
  model: AnyModelOptionWithVision,
  locale: CountryLanguage,
  availability: AgentEnvAvailability,
): string | null {
  const t = scopedTranslation.scopedT(locale).t;
  switch (model.apiProvider) {
    case ApiProvider.OPENROUTER:
      return availability.openRouter
        ? null
        : `${t("selector.addEnvKey")}: OPENROUTER_API_KEY → openrouter.ai/keys`;
    case ApiProvider.UNCENSORED_AI:
      return availability.uncensoredAI
        ? null
        : `${t("selector.addEnvKey")}: UNCENSORED_AI_API_KEY`;
    case ApiProvider.FREEDOMGPT:
      return availability.freedomGPT
        ? null
        : `${t("selector.addEnvKey")}: FREEDOMGPT_API_KEY`;
    case ApiProvider.GAB_AI:
      return availability.gabAI
        ? null
        : `${t("selector.addEnvKey")}: GAB_AI_API_KEY`;
    case ApiProvider.VENICE_AI:
      return availability.veniceAI
        ? null
        : `${t("selector.addEnvKey")}: VENICE_AI_API_KEY → venice.ai`;
    case ApiProvider.NANO_GPT:
      return availability.nanoGPT
        ? null
        : `${t("selector.addEnvKey")}: NANO_GPT_API_KEY → nano-gpt.com/api`;
    case ApiProvider.OPENUNCENSORED:
      return availability.openUncensored === true
        ? null
        : `${t("selector.addEnvKey")}: OPENUNCENSORED_API_KEY → openuncensored.com/credits`;
    case ApiProvider.COMPUTE_CHEAP:
      return availability.computeCheap === true
        ? null
        : `${t("selector.addEnvKey")}: COMPUTE_CHEAP_API_KEY → compute.cheap`;
    case ApiProvider.CLAUDE_CODE:
      return availability.claudeCode
        ? null
        : `${t("selector.addEnvKey")}: CLAUDE_CODE_ENABLED=true (install claude CLI)`;
    case ApiProvider.NATIVE_AGENT:
      return null;
    case ApiProvider.OPENAI_IMAGES:
      return availability.openAiImages
        ? null
        : `${t("selector.addEnvKey")}: OPENAI_API_KEY → platform.openai.com/api-keys`;
    case ApiProvider.REPLICATE:
      return availability.replicate
        ? null
        : `${t("selector.addEnvKey")}: REPLICATE_API_TOKEN → replicate.com/account/api-tokens`;
    case ApiProvider.FAL_AI:
      return availability.falAi
        ? null
        : `${t("selector.addEnvKey")}: FAL_AI_API_KEY → fal.ai/dashboard/keys`;
    case ApiProvider.MODELSLAB:
      return availability.modelsLab
        ? null
        : `${t("selector.addEnvKey")}: MODELSLAB_API_KEY → modelslab.com`;
    case ApiProvider.AIMLAPI:
      return availability.aimlApi === true
        ? null
        : `${t("selector.addEnvKey")}: AIMLAPI_API_KEY → aimlapi.com`;
    default:
      return null;
  }
}

const INHERITED_HINT_KEYS = {
  ownSkill: "kind.modes.skillHint",
  skill: "kind.modes.skillHint",
  studio: "kind.modes.studioHint",
  system: "kind.modes.systemHint",
} as const satisfies Record<Exclude<MediaModelSource, "favorite">, string>;

const INHERITED_LABEL_KEYS = {
  ownSkill: "kind.source.skill",
  skill: "kind.source.skill",
  studio: "kind.source.studio",
  system: "kind.source.system",
} as const satisfies Record<Exclude<MediaModelSource, "favorite">, string>;

export function ModelSelector({
  modelSelection,
  onChange,
  onSelect,
  characterModelSelection,
  inheritedFrom = "skill",
  readOnly = false,
  locale,
  user,
  compact = false,
  chatOnly = false,
  newSelection = false,
  allowedRoles,
  requiredInputs,
  modelFilter,
  listOnly = false,
  leading,
  listTitle,
  defaultSort,
}: ModelSelectorProps): JSX.Element {
  const availability = useProviderAvailability();
  const { t } = scopedTranslation.scopedT(locale);
  // What this list holds decides its sorts, filters, modes and row facts.
  const kind = chatOnly ? "chat" : modelKindFromRoles(allowedRoles);
  const profile = MODEL_KIND_PROFILES[kind];
  // UI state - initialize to CHARACTER_BASED if modelSelection is null or matches the character selection
  const isMatchingCharacterSelection = selectionsMatch(
    modelSelection,
    characterModelSelection,
  );
  const initialUseSkillBased =
    (!modelSelection || isMatchingCharacterSelection) &&
    !!characterModelSelection;
  const [useSkillBased, setUseSkillBased] = useState(initialUseSkillBased);
  const [sortState, setSortState] = useState<ModelSortState>(
    () =>
      defaultSort ??
      resolveInitialModelSort(
        initialUseSkillBased && characterModelSelection
          ? characterModelSelection
          : modelSelection,
      ),
  );

  // Sync mode/sort when props change externally (e.g. switching skill or clearing override).
  // Never snap back to CHARACTER_BASED on user-initiated modelSelection edits.
  const [prevSelections, setPrevSelections] = useState({
    characterModelSelection,
    modelSelection,
  });
  if (
    prevSelections.characterModelSelection !== characterModelSelection ||
    prevSelections.modelSelection !== modelSelection
  ) {
    const characterChanged =
      prevSelections.characterModelSelection !== characterModelSelection;
    const prevModelSelection = prevSelections.modelSelection;
    const modelChanged = prevModelSelection !== modelSelection;
    setPrevSelections({ characterModelSelection, modelSelection });
    if (
      characterModelSelection &&
      (!modelSelection || (characterChanged && isMatchingCharacterSelection))
    ) {
      setUseSkillBased(true);
      if (characterChanged) {
        setSortState(resolveInitialModelSort(characterModelSelection));
      }
    } else if (
      modelChanged &&
      modelSelection?.selectionType === ModelSelectionType.FILTERS
    ) {
      const incoming = extractSortState(modelSelection);
      if (
        (incoming.sortBy !== undefined ||
          prevModelSelection?.sortBy !== undefined) &&
        !sortStatesEqual(incoming, sortState)
      ) {
        setSortState(incoming);
      }
    }
  }

  const [searchQuery, setSearchQuery] = useState("");
  const rootRef = useRef<DivRefObject>(null);
  // A search starts at its best hits, also when the list was scrolled down.
  useEffect(() => {
    if (listOnly && searchQuery) {
      rootRef.current?.scrollIntoView({ block: "start" });
    }
  }, [listOnly, searchQuery]);
  const showUnfilteredModels = false;
  const [showLegacyByGroup, setShowLegacyByGroup] = useState<
    Record<string, boolean>
  >({});
  // When allowedRoles is set, default tab to the appropriate type
  const defaultModelTypeTab = useMemo((): ModelType => {
    if (!allowedRoles) {
      return "text";
    }
    if (allowedRoles.includes("image-gen")) {
      return "image";
    }
    if (allowedRoles.includes("video-gen")) {
      return "video";
    }
    if (
      allowedRoles.includes("tts") ||
      allowedRoles.includes("stt") ||
      allowedRoles.includes("audio-gen")
    ) {
      return "audio";
    }
    return "text";
  }, [allowedRoles]);
  const [modelTypeTab, setModelTypeTab] =
    useState<ModelType>(defaultModelTypeTab);
  const isChatList = kind === "chat" && modelTypeTab === "text";
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // Current selection - use character's selection if in CHARACTER_BASED mode
  const currentSelection =
    useSkillBased && characterModelSelection
      ? characterModelSelection
      : (modelSelection ?? { selectionType: ModelSelectionType.FILTERS });

  // Determine current mode
  const mode = useSkillBased
    ? ModelSelectionType.CHARACTER_BASED
    : currentSelection.selectionType;

  // activeSelection is used for filtering models - use currentSelection
  const activeSelection = currentSelection;

  // For slider UI, show character filters when in CHARACTER_BASED, otherwise show modelSelection filters
  // Both FILTERS and MANUAL types store filter ranges
  const sliderSource =
    useSkillBased && characterModelSelection
      ? characterModelSelection
      : modelSelection;

  // A range of a filter this kind does not offer (a skill's intelligence
  // range on an image list) is not applied: the user could not see or clear it.
  const intelligenceIndices = useMemo(
    () =>
      profile.filters.intelligence &&
      sliderSource &&
      sliderSource.intelligenceRange
        ? getIndicesFromRange(
            sliderSource.intelligenceRange,
            INTELLIGENCE_DISPLAY,
          )
        : { min: 0, max: INTELLIGENCE_DISPLAY.length - 1 },
    [sliderSource, profile.filters.intelligence],
  );

  const contentIndices = useMemo(
    () =>
      profile.filters.content && sliderSource && sliderSource.contentRange
        ? getIndicesFromRange(sliderSource.contentRange, CONTENT_DISPLAY)
        : { min: 0, max: CONTENT_DISPLAY.length - 1 },
    [sliderSource, profile.filters.content],
  );

  const priceIndices = useMemo(
    () =>
      profile.filters.price && sliderSource && sliderSource.priceRange
        ? getIndicesFromRange(sliderSource.priceRange, PRICE_DISPLAY)
        : { min: 0, max: PRICE_DISPLAY.length - 1 },
    [sliderSource, profile.filters.price],
  );

  const manualModelId: AnyModelId | undefined = (() => {
    if (
      modelSelection &&
      "manualModelId" in modelSelection &&
      typeof modelSelection.manualModelId === "string"
    ) {
      return modelSelection.manualModelId;
    }
    if (
      useSkillBased &&
      characterModelSelection &&
      characterModelSelection.selectionType === ModelSelectionType.MANUAL
    ) {
      return characterModelSelection.manualModelId;
    }
    return undefined;
  })();

  // Sorts that mean nothing for this kind drop out (a voice list ignores a
  // skill's "filter level, then intelligence" order).
  const { sortBy, sortDirection, sortBy2, sortDirection2 } = sortForKind(
    sortState,
    profile,
  );

  // Calculate filtered models and best model
  const intelligenceRange = getRangeFromIndices(
    intelligenceIndices,
    INTELLIGENCE_DISPLAY,
  );
  const contentRange = getRangeFromIndices(contentIndices, CONTENT_DISPLAY);
  const priceRange = getRangeFromIndices(priceIndices, PRICE_DISPLAY);

  const filteredModels = useMemo(() => {
    if (allowedRoles) {
      // Media model selector: bypass LLM hard-filter, use role-based filtering
      // Extract only the shared filter props (not manualModelId) so the
      // AnyManualModelSelection union is narrowed to FiltersModelSelection.
      const selectionForRole: FiltersModelSelection | null =
        activeSelection.selectionType === ModelSelectionType.FILTERS ||
        activeSelection.selectionType === ModelSelectionType.MANUAL
          ? {
              selectionType: ModelSelectionType.FILTERS,
              intelligenceRange: profile.filters.intelligence
                ? activeSelection.intelligenceRange
                : undefined,
              priceRange: profile.filters.price
                ? activeSelection.priceRange
                : undefined,
              contentRange: profile.filters.content
                ? activeSelection.contentRange
                : undefined,
              sortBy,
              sortDirection,
              sortBy2,
              sortDirection2,
            }
          : null;
      const base = getFilteredModelsByRoleDispatch(
        selectionForRole,
        allowedRoles,
        user,
        availability,
      );
      const withInputFilter = requiredInputs
        ? base.filter((m) =>
            requiredInputs.every((mod) => m.inputs.includes(mod)),
          )
        : base;
      return withInputFilter.filter((m) =>
        modelOptionToTypes(m).includes(modelTypeTab),
      );
    }
    const filtersModelSelection: FiltersModelSelection = {
      selectionType: ModelSelectionType.FILTERS,
      intelligenceRange,
      priceRange,
      contentRange,
      sortBy,
      sortDirection,
      sortBy2,
      sortDirection2,
    };
    const base = filterChatModels(filtersModelSelection, user, availability);
    return base.filter((m) => modelOptionToTypes(m).includes(modelTypeTab));
  }, [
    allowedRoles,
    requiredInputs,
    profile,
    activeSelection,
    intelligenceRange,
    priceRange,
    contentRange,
    sortBy,
    sortDirection,
    sortBy2,
    sortDirection2,
    user,
    availability,
    modelTypeTab,
  ]);

  // Helper to update value
  const updateValue = (next: AnyRoleModelSelection | null): void => {
    if (readOnly || !onChange) {
      return;
    }
    onChange(next);
  };

  // Mode change handlers
  const handleModeChange = (
    newMode:
      | typeof ModelSelectionType.CHARACTER_BASED
      | typeof ModelSelectionType.FILTERS
      | typeof ModelSelectionType.MANUAL,
  ): void => {
    setSearchQuery("");
    if (newMode === ModelSelectionType.CHARACTER_BASED) {
      // Toggle UI state and set form value to null
      setUseSkillBased(true);
      setSortState(resolveInitialModelSort(characterModelSelection));
      updateValue(null);
    } else {
      setUseSkillBased(false);

      // A new selection leaving skill-based mode for Filter-Based starts from
      // the platform default sort, not the skill's inherited one.
      const nextSort =
        newMode === ModelSelectionType.FILTERS
          ? resolveFiltersSwitchSort({
              current: sortState,
              newSelection,
              fromSkillBased: useSkillBased,
            })
          : sortState;
      if (nextSort !== sortState) {
        setSortState(nextSort);
      }

      // Use current slider values and active sort state
      const baseProps = {
        intelligenceRange: getRangeFromIndices(
          intelligenceIndices,
          INTELLIGENCE_DISPLAY,
        ),
        priceRange: getRangeFromIndices(priceIndices, PRICE_DISPLAY),
        contentRange: getRangeFromIndices(contentIndices, CONTENT_DISPLAY),
        sortBy: nextSort.sortBy,
        sortDirection: nextSort.sortDirection,
        sortBy2: nextSort.sortBy2,
        sortDirection2: nextSort.sortDirection2,
      };

      if (newMode === ModelSelectionType.MANUAL) {
        // Try to keep current model, otherwise pick first available filtered model
        const firstAvailable = filteredModels.find((m) =>
          isProviderAvailable(m, availability),
        );
        const currentModel =
          manualModelId ??
          firstAvailable?.id ??
          filteredModels[0]?.id ??
          getAllModelOptions()[0]?.id;
        if (currentModel) {
          updateValue(buildManualSelection(currentModel, baseProps));
        }
      } else {
        updateValue({
          selectionType: ModelSelectionType.FILTERS,
          ...baseProps,
        });
      }
    }
  };

  // Range change handlers - switch to FILTERS mode when editing (unless already in MANUAL)
  const handleIntelligenceChange = (min: number, max: number): void => {
    setUseSkillBased(false);
    const override = {
      intelligenceRange: getRangeFromIndices(
        { min, max },
        INTELLIGENCE_DISPLAY,
      ),
    };
    if (manualModelId) {
      updateValue(buildManualSelection(manualModelId, override));
    } else {
      updateValue({
        selectionType: ModelSelectionType.FILTERS,
        priceRange,
        contentRange,
        sortBy,
        sortDirection,
        sortBy2,
        sortDirection2,
        ...override,
      });
    }
  };

  const handleContentChange = (min: number, max: number): void => {
    setUseSkillBased(false);
    const override = {
      contentRange: getRangeFromIndices({ min, max }, CONTENT_DISPLAY),
    };
    if (manualModelId) {
      updateValue(buildManualSelection(manualModelId, override));
    } else {
      updateValue({
        selectionType: ModelSelectionType.FILTERS,
        intelligenceRange,
        priceRange,
        sortBy,
        sortDirection,
        sortBy2,
        sortDirection2,
        ...override,
      });
    }
  };

  const handlePriceChange = (min: number, max: number): void => {
    setUseSkillBased(false);
    const override = {
      priceRange: getRangeFromIndices({ min, max }, PRICE_DISPLAY),
    };
    if (manualModelId) {
      updateValue(buildManualSelection(manualModelId, override));
    } else {
      updateValue({
        selectionType: ModelSelectionType.FILTERS,
        intelligenceRange,
        contentRange,
        sortBy,
        sortDirection,
        sortBy2,
        sortDirection2,
        ...override,
      });
    }
  };

  const buildManualSelection = (
    modelId: AnyModelId,
    overrides?: Partial<Omit<FiltersModelSelection, "selectionType">>,
  ): AnyRoleModelSelection => {
    const filterProps: Omit<FiltersModelSelection, "selectionType"> = {
      intelligenceRange:
        overrides?.intelligenceRange ??
        getRangeFromIndices(intelligenceIndices, INTELLIGENCE_DISPLAY),
      priceRange:
        overrides?.priceRange ??
        getRangeFromIndices(priceIndices, PRICE_DISPLAY),
      contentRange:
        overrides?.contentRange ??
        getRangeFromIndices(contentIndices, CONTENT_DISPLAY),
      sortBy: "sortBy" in (overrides ?? {}) ? overrides?.sortBy : sortBy,
      sortDirection:
        "sortDirection" in (overrides ?? {})
          ? overrides?.sortDirection
          : sortDirection,
      sortBy2: "sortBy2" in (overrides ?? {}) ? overrides?.sortBy2 : sortBy2,
      sortDirection2:
        "sortDirection2" in (overrides ?? {})
          ? overrides?.sortDirection2
          : sortDirection2,
    };
    const imgId = Object.values(ImageGenModelId).find((v) => v === modelId);
    if (imgId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: imgId,
        ...filterProps,
      };
    }
    const musicId = Object.values(MusicGenModelId).find((v) => v === modelId);
    if (musicId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: musicId,
        ...filterProps,
      };
    }
    const videoId = Object.values(VideoGenModelId).find((v) => v === modelId);
    if (videoId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: videoId,
        ...filterProps,
      };
    }
    const ttsId = Object.values(TtsModelId).find((v) => v === modelId);
    if (ttsId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ttsId,
        ...filterProps,
      };
    }
    const sttId = Object.values(SttModelId).find((v) => v === modelId);
    if (sttId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: sttId,
        ...filterProps,
      };
    }
    const imgVisionId = Object.values(ImageVisionModelId).find(
      (v) => v === modelId,
    );
    if (imgVisionId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: imgVisionId,
        ...filterProps,
      };
    }
    const videoVisionId = Object.values(VideoVisionModelId).find(
      (v) => v === modelId,
    );
    if (videoVisionId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: videoVisionId,
        ...filterProps,
      };
    }
    const audioVisionId = Object.values(AudioVisionModelId).find(
      (v) => v === modelId,
    );
    if (audioVisionId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: audioVisionId,
        ...filterProps,
      };
    }
    // Default: chat model
    const chatId = Object.values(ChatModelId).find((v) => v === modelId);
    if (chatId !== undefined) {
      return {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: chatId,
        ...filterProps,
      };
    }
    // Fallback to filters if model ID not found in any enum
    return { selectionType: ModelSelectionType.FILTERS, ...filterProps };
  };

  const handleModelSelect = (modelId: AnyModelId): void => {
    setUseSkillBased(false);
    const selected = buildManualSelection(modelId);
    updateValue(selected);
    void onSelect?.(selected);
  };

  // Type tab change handler
  const handleTypeTabChange = (newType: ModelType): void => {
    setModelTypeTab(newType);
    setSearchQuery("");
    if (newType !== "text") {
      // Image/audio: force MANUAL, auto-select first available model of that type
      setUseSkillBased(false);
      const first = getAllModelOptions().find(
        (m) =>
          modelOptionToTypes(m).includes(newType) &&
          isProviderAvailable(m, availability),
      );
      if (first) {
        updateValue(buildManualSelection(first.id));
      }
    }
  };

  // Sort change handler: updates sort state via pure reducer; persists in FILTERS mode
  const applySortAction = (action: ModelSortAction): void => {
    const nextSort = modelSortReducer(sortState, action);
    setSortState(nextSort);
    if (mode === ModelSelectionType.FILTERS) {
      updateValue({
        selectionType: ModelSelectionType.FILTERS,
        intelligenceRange,
        priceRange,
        contentRange,
        sortBy: nextSort.sortBy,
        sortDirection: nextSort.sortDirection,
        sortBy2: nextSort.sortBy2,
        sortDirection2: nextSort.sortDirection2,
      });
    }
  };

  const handlePrimarySortClick = (field: SortField): void => {
    applySortAction({ type: "selectPrimary", field });
  };

  const handleSecondarySortClick = (field: SortField): void => {
    applySortAction({ type: "selectSecondary", field });
  };

  const handleRemovePrimarySort = (): void => {
    applySortAction({ type: "removePrimary" });
  };

  const handleRemoveSecondarySort = (): void => {
    applySortAction({ type: "removeSecondary" });
  };

  const bestFilteredModel = useMemo(() => {
    return filteredModels.length > 0 ? filteredModels[0] : null;
  }, [filteredModels]);

  const bestModel = useMemo(() => {
    if (mode === ModelSelectionType.MANUAL && manualModelId) {
      return resolveManualPick(
        manualModelId,
        allowedRoles ?? ["llm"],
        user,
        availability,
      );
    } else if (mode === ModelSelectionType.CHARACTER_BASED) {
      if (characterModelSelection) {
        return getBestModelByRoleDispatch(
          characterModelSelection,
          allowedRoles ?? ["llm"],
          user,
          availability,
        );
      }
      return null;
    }
    return bestFilteredModel;
  }, [
    mode,
    manualModelId,
    bestFilteredModel,
    characterModelSelection,
    user,
    allowedRoles,
    availability,
  ]);

  // For non-admins: hide models whose provider is unavailable (admins see them with setup-required styling)
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  // Get models to show (filtered or all), always constrained by type tab.
  // For admins: append env-unavailable models (grayed out with setup info).
  const listedModels = useMemo(() => {
    const typeFilter = (m: AnyModelOptionWithVision): boolean =>
      modelOptionToTypes(m).includes(modelTypeTab) &&
      (modelTypeTab !== "text" ||
        (!modelMatchesRoleLocal(m, "image-gen") &&
          !modelMatchesRoleLocal(m, "video-gen") &&
          !modelMatchesRoleLocal(m, "audio-gen") &&
          !modelMatchesRoleLocal(m, "tts") &&
          !modelMatchesRoleLocal(m, "stt")));

    // When a specific role is requested, restrict to models matching that role.
    // Without this, admin extras and unfiltered views bleed TTS into audio-gen
    // selectors (both map to the "audio" tab type).
    const roleFilter = (m: AnyModelOptionWithVision): boolean =>
      !allowedRoles || allowedRoles.some((r) => modelMatchesRoleLocal(m, r));

    if (showUnfilteredModels) {
      const all = getAllModelOptions().filter(
        (m) => typeFilter(m) && roleFilter(m),
      );
      return isAdmin
        ? all
        : deduplicateCheapestPerModel(
            all.filter((m) => isProviderAvailable(m, availability)),
            false,
          );
    }

    if (!isAdmin) {
      // Non-admins: filteredModels is already env-available only
      return filteredModels;
    }

    // Admin: filteredModels has env-available models; append env-unavailable ones
    const filteredIds = new Set(filteredModels.map((m) => m.id));
    const adminExtras = getAllModelOptions().filter(
      (m) =>
        typeFilter(m) &&
        roleFilter(m) &&
        !filteredIds.has(m.id) &&
        !isProviderAvailable(m, availability) &&
        // Env-unavailable extras must honor the same slider ranges, otherwise
        // they bleed into the list regardless of the intelligence/content/price filter.
        modelMeetsFilterRanges(m, {
          intelligenceRange,
          contentRange,
          priceRange,
        }),
    );
    return [...filteredModels, ...adminExtras];
  }, [
    showUnfilteredModels,
    filteredModels,
    intelligenceRange,
    contentRange,
    priceRange,
    isAdmin,
    allowedRoles,
    modelTypeTab,
    availability,
  ]);

  const modelsToShow = useMemo(
    () => (modelFilter ? listedModels.filter(modelFilter) : listedModels),
    [listedModels, modelFilter],
  );

  // Compute which model names appear with multiple providers (need provider suffix)
  const duplicateModelNames = useMemo(() => {
    const nameCount = new Map<string, number>();
    for (const model of modelsToShow) {
      nameCount.set(model.name, (nameCount.get(model.name) ?? 0) + 1);
    }
    return new Set(
      [...nameCount.entries()]
        .filter(([, count]) => count > 1)
        .map(([name]) => name),
    );
  }, [modelsToShow]);

  // Search-filtered models (applied after all other filters)
  const searchFilteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return modelsToShow;
    }
    return modelsToShow.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        modelProviders[m.provider]?.name.toLowerCase().includes(q),
    );
  }, [searchQuery, modelsToShow]);

  // Voices: language and gender filters. A voice counts for a language when
  // it can read it (multilingual voices too), not only its recording language.
  const voiceLanguages = useMemo(() => {
    if (!profile.voiceFilters) {
      return [];
    }
    const codes = new Set<string>();
    for (const model of modelsToShow) {
      if (model.voiceMeta?.language) {
        codes.add(baseSpeechLanguage(model.voiceMeta.language));
      }
    }
    const viewerLanguage = baseSpeechLanguage(locale);
    return [...codes]
      .map((code) => ({
        code,
        label: speechLanguageName(code, locale),
        count: modelsToShow.filter((m) => voiceReadsLanguage(m, code)).length,
      }))
      .toSorted(
        (a, b) =>
          Number(b.code === viewerLanguage) -
            Number(a.code === viewerLanguage) || a.label.localeCompare(b.label),
      );
  }, [profile.voiceFilters, modelsToShow, locale]);
  const [voiceLanguage, setVoiceLanguage] = useState<string>(() => {
    const viewerLanguage = baseSpeechLanguage(locale);
    return voiceLanguages.some((entry) => entry.code === viewerLanguage)
      ? viewerLanguage
      : ALL_VOICES;
  });
  const [voiceGender, setVoiceGender] = useState<
    VoiceGender | typeof ALL_VOICES
  >(ALL_VOICES);
  const listModels = useMemo(() => {
    if (!profile.voiceFilters) {
      return searchFilteredModels;
    }
    return searchFilteredModels.filter(
      (m) =>
        (voiceLanguage === ALL_VOICES ||
          voiceReadsLanguage(m, voiceLanguage)) &&
        (voiceGender === ALL_VOICES || m.voiceMeta?.gender === voiceGender),
    );
  }, [profile.voiceFilters, searchFilteredModels, voiceLanguage, voiceGender]);

  // Models that match the search but were excluded by the active filters
  const searchExtraModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return [];
    }
    // Exclude models already shown in the main list (after search filtering)
    const shownIds = new Set(searchFilteredModels.map((m) => m.id));
    const typeFilter = (m: AnyModelOptionWithVision): boolean =>
      modelOptionToTypes(m).includes(modelTypeTab) &&
      (modelTypeTab !== "text" ||
        (!modelMatchesRoleLocal(m, "image-gen") &&
          !modelMatchesRoleLocal(m, "video-gen") &&
          !modelMatchesRoleLocal(m, "audio-gen") &&
          !modelMatchesRoleLocal(m, "tts") &&
          !modelMatchesRoleLocal(m, "stt")));
    const roleFilter = (m: AnyModelOptionWithVision): boolean =>
      !allowedRoles || allowedRoles.some((r) => modelMatchesRoleLocal(m, r));
    return deduplicateCheapestPerModel(
      getAllModelOptions().filter(
        (m) =>
          !shownIds.has(m.id) &&
          typeFilter(m) &&
          roleFilter(m) &&
          (!modelFilter || modelFilter(m)) &&
          (isAdmin || isProviderAvailable(m, availability)) &&
          (m.name.toLowerCase().includes(q) ||
            modelProviders[m.provider]?.name.toLowerCase().includes(q)),
      ),
      isAdmin,
    );
  }, [
    searchQuery,
    searchFilteredModels,
    allowedRoles,
    modelFilter,
    modelTypeTab,
    isAdmin,
    availability,
  ]);

  // Sort and group models
  const sortedAndGroupedModels = useMemo(() => {
    if (!sortBy) {
      // Default: group by provider, available providers first, within each group available-first then price-asc
      const sorted = [...listModels].toSorted((a, b) => {
        const aAvail = isProviderAvailable(a, availability) ? 0 : 1;
        const bAvail = isProviderAvailable(b, availability) ? 0 : 1;
        if (aAvail !== bAvail) {
          return aAvail - bAvail;
        }
        return (
          shownModelPrice(a, availability.measuredAnswers) -
          shownModelPrice(b, availability.measuredAnswers)
        );
      });
      const grouped: Record<string, AnyModelOptionWithVision[]> = {};
      for (const model of sorted) {
        const label = modelProviders[model.provider]?.name ?? model.provider;
        if (!grouped[label]) {
          grouped[label] = [];
        }
        grouped[label].push(model);
      }
      return grouped;
    }

    // Get sort value and label based on field
    const getSortInfo = (
      model: AnyModelOptionWithVision,
    ): { value: number; label: string } => {
      switch (sortBy) {
        case ModelSortField.INTELLIGENCE: {
          const idx = INTELLIGENCE_DISPLAY.findIndex(
            (d) => d.value === model.intelligence,
          );
          return {
            value: idx === -1 ? 0 : idx,
            label: t(INTELLIGENCE_DISPLAY[idx]?.label ?? ""),
          };
        }
        case ModelSortField.PRICE: {
          // The owner's rows are priced by the route their turn runs on.
          const priced =
            getOwnerChatPriceRoute(model.id, user, availability) ?? model;
          if (isAdmin && ownerSubscriptionName(priced) !== null) {
            // The owner pays no credits on their own subscription.
            return { value: 0, label: t("creditDisplay.subscription.badge") };
          }
          const cost = shownModelPrice(priced, availability.measuredAnswers);
          // Transcription sorts by what its badge shows: credits per minute
          // (the 30 s reference price hits per-request floors and ties).
          const minute = sttMinuteCredits(priced);
          return {
            value: minute ?? cost,
            label: hasVariableSttPrice(priced.id, priced.apiProvider)
              ? t("kind.price.approxPerMinute", {
                  cost: formatCreditPrice(minute ?? cost, locale),
                })
              : typeof priced.creditCost === "function"
                ? formatAnswerPriceLabel(cost, locale)
                : cost === 0
                  ? t("selector.free")
                  : cost === 1
                    ? t("selector.creditsSingle")
                    : t("selector.creditsExact", {
                        cost: formatCreditPrice(cost, locale),
                      }),
          };
        }
        case ModelSortField.CONTENT: {
          const idx = CONTENT_DISPLAY.findIndex(
            (d) => d.value === model.content,
          );
          return {
            value: idx === -1 ? 0 : idx,
            label: t(CONTENT_DISPLAY[idx]?.label ?? ""),
          };
        }
        default:
          return { value: 0, label: "" };
      }
    };

    // Price: one flat list, cheapest first. A header per distinct price
    // ("0.1 credits", "0.2 credits", ...) only repeated what each row shows.
    if (sortBy === ModelSortField.PRICE) {
      const direction = sortDirection === ModelSortDirection.DESC ? -1 : 1;
      return {
        "": [...listModels].toSorted(
          (a, b) => direction * (getSortInfo(a).value - getSortInfo(b).value),
        ),
      };
    }

    // Group models by primary sort label, preserving canonical tier order for Content/Intelligence
    const buckets: Record<string, AnyModelOptionWithVision[]> = {};
    for (const model of listModels) {
      const { label } = getSortInfo(model);
      if (!buckets[label]) {
        buckets[label] = [];
      }
      buckets[label].push(model);
    }

    if (sortBy === ModelSortField.CONTENT) {
      const tierOrder =
        sortDirection === ModelSortDirection.ASC
          ? [...CONTENT_GROUP_ORDER].toReversed()
          : [...CONTENT_GROUP_ORDER];
      const ordered: Record<string, AnyModelOptionWithVision[]> = {};
      for (const tierValue of tierOrder) {
        const tier = CONTENT_DISPLAY.find((d) => d.value === tierValue);
        const label = tier ? t(tier.label) : "";
        if (label && buckets[label]) {
          ordered[label] = buckets[label];
        }
      }
      for (const [label, list] of Object.entries(buckets)) {
        if (!ordered[label]) {
          ordered[label] = list;
        }
      }
      return ordered;
    }

    if (sortBy === ModelSortField.INTELLIGENCE) {
      const tiers =
        sortDirection === ModelSortDirection.ASC
          ? INTELLIGENCE_DISPLAY
          : INTELLIGENCE_DISPLAY.toReversed();
      const ordered: Record<string, AnyModelOptionWithVision[]> = {};
      for (const tier of tiers) {
        const label = t(tier.label);
        if (label && buckets[label]) {
          ordered[label] = buckets[label];
        }
      }
      for (const [label, list] of Object.entries(buckets)) {
        if (!ordered[label]) {
          ordered[label] = list;
        }
      }
      return ordered;
    }

    return buckets;
  }, [
    listModels,
    sortBy,
    sortDirection,
    t,
    availability,
    isAdmin,
    user,
    locale,
  ]);

  // Get display models (limited or all)
  // Always grouped (by provider in default view, by tier when sort is active)
  const displayModels = sortedAndGroupedModels;

  // Available type tabs (only show tabs that have at least 1 accessible model)
  const allModels = useMemo(() => getAllModelOptions(), []);
  const availableTypes = useMemo((): ModelType[] => {
    if (chatOnly) {
      return ["text"];
    }
    // When allowedRoles is set, only show the tab matching that role's primary type.
    // Models like Gemini image-gen have modelTypes: ["text","image"] but in a media
    // selector we only want the media tab (image/audio/video), not the chat tab.
    if (allowedRoles) {
      const hasRoleType = allModels.some(
        (m) =>
          allowedRoles.some((r) => modelMatchesRoleLocal(m, r)) &&
          modelOptionToTypes(m).includes(defaultModelTypeTab) &&
          (isAdmin || isProviderAvailable(m, availability)),
      );
      return hasRoleType ? [defaultModelTypeTab] : [];
    }
    const types: ModelType[] = ["text"];
    const hasImage = allModels.some(
      (m) =>
        modelOptionToTypes(m).includes("image") &&
        (isAdmin || isProviderAvailable(m, availability)),
    );
    const hasAudio = allModels.some(
      (m) =>
        modelOptionToTypes(m).includes("audio") &&
        (isAdmin || isProviderAvailable(m, availability)),
    );
    if (hasImage) {
      types.push("image");
    }
    if (hasAudio) {
      types.push("audio");
    }
    return types;
  }, [
    chatOnly,
    allowedRoles,
    defaultModelTypeTab,
    allModels,
    isAdmin,
    availability,
  ]);

  /**
   * Model rows. Users get one row per model (already deduplicated upstream).
   * Admins see every provider: rows collapse per model name with a provider
   * chip per distinct id, so the list stays as long as the user's.
   */
  const renderModelRows = (
    models: AnyModelOptionWithVision[],
    alwaysDimmed: boolean,
  ): JSX.Element[] => {
    const isDimmed = (model: AnyModelOptionWithVision): boolean =>
      alwaysDimmed ||
      (showUnfilteredModels &&
        !filteredModels.some(
          (m: AnyModelOptionWithVision) => m.id === model.id,
        ));
    if (!isAdmin) {
      return models.map((model) => (
        <ModelCard
          key={`${model.id}:${model.apiProvider}`}
          model={model}
          isBest={
            !listOnly && !alwaysDimmed && model.id === bestFilteredModel?.id
          }
          selected={
            mode === ModelSelectionType.MANUAL && manualModelId === model.id
          }
          onClick={() => handleModelSelect(model.id)}
          dimmed={isDimmed(model)}
          disabled={readOnly}
          setupRequired={getSetupRequiredMessage(model, locale, availability)}
          providerSuffix={
            duplicateModelNames.has(model.name)
              ? getModelRouteLabel(model, isAdmin, t)
              : null
          }
          t={t}
          locale={locale}
          viewerIsOwner={isAdmin}
          facts={modelFactsFor(model, kind)}
          showInputIcons={profile.inputIcons}
          priceInSubtitle={isChatList}
        />
      ));
    }
    return groupModelsForAdmin(models).map((group) => {
      const selectedOption =
        mode === ModelSelectionType.MANUAL
          ? group.options.find((o) => o.id === manualModelId)
          : undefined;
      const representative =
        selectedOption ??
        group.options.find((o) => o.id === bestFilteredModel?.id) ??
        group.options.find((o) => isProviderAvailable(o, availability)) ??
        group.options[0];
      if (!representative) {
        return <Div key={group.key} />;
      }
      return (
        <Div key={group.key} className="flex flex-col gap-1">
          <ModelCard
            model={representative}
            isBest={
              !listOnly &&
              !alwaysDimmed &&
              group.options.some((o) => o.id === bestFilteredModel?.id)
            }
            selected={selectedOption !== undefined}
            onClick={() => handleModelSelect(representative.id)}
            dimmed={isDimmed(representative)}
            disabled={readOnly}
            setupRequired={getSetupRequiredMessage(
              representative,
              locale,
              availability,
            )}
            t={t}
            locale={locale}
            viewerIsOwner
            priceModel={
              getOwnerChatPriceRoute(representative.id, user, availability) ??
              representative
            }
            facts={modelFactsFor(representative, kind)}
            showInputIcons={profile.inputIcons}
            priceInSubtitle={isChatList}
          />
          {group.options.length > 1 && (
            <ProviderChips
              group={group}
              selectedId={selectedOption?.id}
              onSelect={handleModelSelect}
              disabled={readOnly}
              availability={availability}
              user={user}
              locale={locale}
              t={t}
            />
          )}
        </Div>
      );
    });
  };

  // A saved pick (the skill's or the user's) that cannot run says so by
  // name instead of "no models match these filters".
  const unservableCurrentPick = bestModel
    ? null
    : unservableManualPick(
        currentSelection,
        null,
        allowedRoles ?? ["llm"],
        availability,
        user,
      );
  const offerAlternatives =
    unservableCurrentPick?.reason === "retired"
      ? availableFreeOfferAlternatives(
          unservableCurrentPick.model.id,
          user,
          availability,
        )
          .filter(
            (model) =>
              !allowedRoles ||
              allowedRoles.some((role) => modelIdMatchesRole(model.id, role)),
          )
          .filter(
            (model) =>
              !requiredInputs ||
              requiredInputs.every((input) => model.inputs.includes(input)),
          )
      : [];

  const hasFilters =
    profile.filters.intelligence ||
    profile.filters.content ||
    profile.filters.price;

  const allChips = buildFilterChips({
    filters: profile.filters,
    intelligenceIndices,
    contentIndices,
    priceIndices,
    sortBy,
    sortDirection,
    sortBy2,
    sortDirection2,
    t,
    handleIntelligenceChange,
    handleContentChange,
    handlePriceChange,
    onRemovePrimarySort: handleRemovePrimarySort,
    onRemoveSecondarySort: handleRemoveSecondarySort,
  });
  // On a phone the search needs the width: icons alone, read out as before.
  const toolbarLabelClass = listOnly ? "max-sm:sr-only" : undefined;
  // The sort button names the order already.
  const activeFilterChips = listOnly
    ? allChips.filter(({ key }) => key !== "sort" && key !== "sort2")
    : allChips;

  const hasDisplayModels = Object.keys(displayModels).length > 0;
  const leadingRows = leading?.(searchQuery.trim().toLowerCase()) ?? null;

  return (
    <TooltipProvider>
      <Div
        ref={rootRef}
        className={
          compact
            ? "flex flex-col gap-3"
            : "flex flex-col gap-4 border rounded-lg p-4"
        }
      >
        {/* Type tabs - Chat / Image / Audio */}
        {!compact && availableTypes.length > 1 && (
          <Div className="flex items-center gap-1 p-0.5 bg-muted/40 rounded-lg">
            {availableTypes.map((type) => (
              <Button
                key={type}
                type="button"
                variant={modelTypeTab === type ? "default" : "ghost"}
                size="sm"
                className="flex-1 h-7 text-xs"
                onClick={() => handleTypeTabChange(type)}
                disabled={readOnly}
              >
                {type === "text"
                  ? t("selector.typeChat")
                  : type === "image"
                    ? t("selector.typeImage")
                    : type === "video"
                      ? t("selector.typeVideo")
                      : t("selector.typeAudio")}
              </Button>
            ))}
          </Div>
        )}

        {/* Model selection mode: one segmented control plus a line that says
            what the chosen mode does. "Best match" only where filters can
            tell models apart (not voices or transcription), unless saved. */}
        {!listOnly && (
          <Div className="flex flex-col gap-1.5">
            <Div className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted/60 p-1">
              {characterModelSelection && (
                <Button
                  type="button"
                  aria-pressed={mode === ModelSelectionType.CHARACTER_BASED}
                  variant={
                    mode === ModelSelectionType.CHARACTER_BASED
                      ? "default"
                      : "ghost"
                  }
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() =>
                    handleModeChange(ModelSelectionType.CHARACTER_BASED)
                  }
                  disabled={readOnly}
                >
                  {t("kind.modes.skill")}
                </Button>
              )}
              {(profile.autoMode || mode === ModelSelectionType.FILTERS) && (
                <Button
                  type="button"
                  aria-pressed={mode === ModelSelectionType.FILTERS}
                  variant={
                    mode === ModelSelectionType.FILTERS ? "default" : "ghost"
                  }
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() => handleModeChange(ModelSelectionType.FILTERS)}
                  disabled={readOnly}
                >
                  {t("kind.modes.auto")}
                </Button>
              )}
              <Button
                type="button"
                aria-pressed={mode === ModelSelectionType.MANUAL}
                variant={
                  mode === ModelSelectionType.MANUAL ? "default" : "ghost"
                }
                size="sm"
                className="h-8 px-2 text-xs"
                onClick={() => handleModeChange(ModelSelectionType.MANUAL)}
                disabled={readOnly}
              >
                {t("kind.modes.manual")}
              </Button>
            </Div>
            <Span className="px-1 text-xs text-muted-foreground">
              {mode === ModelSelectionType.FILTERS
                ? t("kind.modes.autoHint")
                : mode === ModelSelectionType.MANUAL
                  ? t("kind.modes.manualHint")
                  : t(INHERITED_HINT_KEYS[inheritedFrom])}
            </Span>
          </Div>
        )}

        {/* Model preview card */}
        {listOnly ? null : bestModel ? (
          <Div className="flex items-center gap-3 rounded-xl border border-primary/40 bg-primary/5 p-3">
            <Div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Icon icon={bestModel.icon} className="h-5 w-5" />
            </Div>
            <Div className="@container flex-1 min-w-0">
              <Span className="block text-[11px] font-medium text-primary">
                {mode === ModelSelectionType.FILTERS
                  ? t("kind.current.auto")
                  : mode === ModelSelectionType.MANUAL
                    ? t("kind.current.manual")
                    : t("kind.current.skill")}
              </Span>
              <Span className="block break-words text-sm font-semibold text-foreground">
                {bestModel.name}
                {duplicateModelNames.has(bestModel.name) ? (
                  <Span className="text-muted-foreground font-normal text-xs">
                    {` (${getModelRouteLabel(bestModel, isAdmin, t)})`}
                  </Span>
                ) : null}
              </Span>
              <Span className="text-xs text-muted-foreground">
                <ModelSubtitle
                  maker={
                    modelProviders[bestModel.provider]?.name ??
                    bestModel.provider
                  }
                  facts={modelFactsFor(bestModel, kind)}
                  locale={locale}
                />
              </Span>
              {!isChatList && (
                <ModelCreditDisplay
                  modelId={bestModel.id}
                  modelOption={
                    getOwnerChatPriceRoute(bestModel.id, user, availability) ??
                    bestModel
                  }
                  variant="badge"
                  badgeVariant="secondary"
                  className="mt-1.5 flex h-5 w-fit max-w-full text-xs bg-background/60"
                  moneyClassName="hidden @3xs:inline"
                  locale={locale}
                  viewerIsOwner={isAdmin}
                />
              )}
            </Div>
            <VoiceSampleButton
              voiceId={bestModel.id}
              locale={locale}
              className="shrink-0"
            />
          </Div>
        ) : (
          <Div className="flex items-center gap-2 p-3 bg-destructive/10 border-2 border-destructive/30 rounded-xl">
            <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
            <Span className="text-xs font-medium text-destructive">
              {unservableCurrentPick
                ? `${
                    unservableCurrentPick.reason === "retired"
                      ? ""
                      : `${unservableCurrentPick.model.name}: `
                  }${unservablePickMessage(unservableCurrentPick, t, locale)}`
                : mode === ModelSelectionType.MANUAL
                  ? t("selector.selectModelBelow")
                  : t("selector.noModelsWarning")}
            </Span>
          </Div>
        )}

        {offerAlternatives.length > 0 && (
          <Div className="flex flex-wrap gap-2">
            {offerAlternatives.map((model) => (
              <Div key={model.id} className="flex flex-col items-start gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-auto whitespace-normal text-left"
                  disabled={readOnly}
                  onClick={() => handleModelSelect(model.id)}
                >
                  {model.name}
                </Button>
                <ModelCreditDisplay
                  modelId={model.id}
                  modelOption={model}
                  locale={locale}
                  variant="text"
                  perAnswer
                />
              </Div>
            ))}
          </Div>
        )}

        {/* Toolbar: search + filters + sort - single integrated row */}
        {(modelTypeTab === "text" || !!allowedRoles) && (
          <Div
            className={cn(
              "flex flex-col gap-1.5",
              listOnly && "sticky top-0 z-10 bg-popover py-3",
            )}
          >
            {/* Row 1: search input + filter button + sort button */}
            <Div className="flex items-center gap-1.5">
              {/* Search input - always visible */}
              <Div className="relative flex-1 min-w-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("selector.searchPlaceholder")}
                  className="pl-8 pr-7 h-8 text-xs"
                  disabled={readOnly}
                />
                {searchQuery && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-muted rounded-sm"
                    onClick={() => setSearchQuery("")}
                    disabled={readOnly}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </Div>

              {/* Filters popover: only the filters this kind of model has */}
              {hasFilters && (
                <Popover open={filtersOpen} onOpenChange={setFiltersOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      data-testid="model-filters-trigger"
                      variant={
                        activeFilterChips.some(
                          (c) => c.key !== "sort" && c.key !== "sort2",
                        )
                          ? "secondary"
                          : "outline"
                      }
                      size="sm"
                      className={cn(
                        "h-8 gap-1.5 text-xs shrink-0",
                        activeFilterChips.some(
                          (c) => c.key !== "sort" && c.key !== "sort2",
                        ) &&
                          "bg-primary/10 text-primary border-primary/30 hover:bg-primary/20",
                      )}
                      disabled={readOnly}
                    >
                      <Filter className="h-3 w-3" />
                      <Span className={toolbarLabelClass}>
                        {activeFilterChips.some(
                          (c) => c.key !== "sort" && c.key !== "sort2",
                        )
                          ? t("selector.filtersActive", {
                              count: activeFilterChips.filter(
                                (c) => c.key !== "sort" && c.key !== "sort2",
                              ).length,
                            })
                          : t("selector.filters")}
                      </Span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-80 p-3 flex flex-col gap-3 overflow-y-auto max-h-[min(480px,var(--radix-popper-available-height))]"
                    align="start"
                    side="bottom"
                    sideOffset={6}
                    avoidCollisions
                    collisionPadding={8}
                  >
                    {profile.filters.intelligence && (
                      <RangeSlider
                        options={INTELLIGENCE_DISPLAY.map((opt) => ({
                          ...opt,
                          label: t(opt.label),
                          description: opt.description
                            ? t(opt.description)
                            : undefined,
                        }))}
                        minIndex={intelligenceIndices.min}
                        maxIndex={intelligenceIndices.max}
                        onChange={handleIntelligenceChange}
                        minLabel={t("ranges.intelligenceRange.minLabel")}
                        maxLabel={t("ranges.intelligenceRange.maxLabel")}
                        disabled={readOnly}
                      />
                    )}
                    {profile.filters.content && (
                      <>
                        <RangeSlider
                          options={CONTENT_DISPLAY.map((opt) => ({
                            value: opt.value,
                            icon: opt.icon,
                            label: t(opt.label),
                            // The legend below explains each tier in a full line
                            description: undefined,
                          }))}
                          minIndex={contentIndices.min}
                          maxIndex={contentIndices.max}
                          onChange={handleContentChange}
                          minLabel={t("ranges.contentRange.minLabel")}
                          maxLabel={t("ranges.contentRange.maxLabel")}
                          disabled={readOnly}
                        />
                        <ContentTierHelp t={t} className="-mt-1" />
                      </>
                    )}
                    {profile.filters.price && (
                      <RangeSlider
                        options={PRICE_DISPLAY.map((opt) => ({
                          ...opt,
                          label: t(opt.label),
                          description: opt.description
                            ? t(opt.description, {
                                cheapMax: PRICE_TIER_CHEAP_MAX_CREDITS,
                                standardMax: PRICE_TIER_STANDARD_MAX_CREDITS,
                              })
                            : undefined,
                        }))}
                        minIndex={priceIndices.min}
                        maxIndex={priceIndices.max}
                        onChange={handlePriceChange}
                        minLabel={t("ranges.priceRange.minLabel")}
                        maxLabel={t("ranges.priceRange.maxLabel")}
                        disabled={readOnly}
                      />
                    )}
                  </PopoverContent>
                </Popover>
              )}

              {/* Sort popover: hidden when only one order makes sense */}
              {profile.sortFields.length > 1 && (
                <Popover open={sortOpen} onOpenChange={setSortOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant={sortBy ? "secondary" : "outline"}
                      size="sm"
                      data-testid="model-selector-sort-trigger"
                      className={cn(
                        "h-8 gap-1.5 text-xs shrink-0",
                        sortBy &&
                          "bg-primary/10 text-primary border-primary/30 hover:bg-primary/20",
                      )}
                      disabled={readOnly}
                    >
                      <ArrowDown className="h-3 w-3" />
                      <Span className={toolbarLabelClass}>
                        {t("selector.sortBy")}
                      </Span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-72 p-3 flex flex-col gap-3 overflow-y-auto max-h-[var(--radix-popper-available-height)]"
                    align="start"
                    side="bottom"
                    sideOffset={6}
                    avoidCollisions
                    collisionPadding={8}
                  >
                    <Div className="flex flex-col gap-1.5">
                      <Span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        {t("selector.sortBy")}
                      </Span>
                      <Div className="flex flex-wrap gap-1">
                        {ModelSortFieldOptions.filter((option) =>
                          profile.sortFields.includes(option.value),
                        ).map((option) => (
                          <Button
                            key={option.value}
                            type="button"
                            variant={
                              sortBy === option.value ? "default" : "outline"
                            }
                            size="sm"
                            aria-pressed={sortBy === option.value}
                            data-testid={`model-selector-sort-primary-${option.value}`}
                            className="h-7 text-xs gap-1"
                            onClick={() => handlePrimarySortClick(option.value)}
                            disabled={readOnly}
                          >
                            {t(option.label)}
                            {sortBy === option.value &&
                              (sortDirection === ModelSortDirection.ASC ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowDown className="h-3 w-3" />
                              ))}
                          </Button>
                        ))}
                      </Div>
                    </Div>
                    {sortBy && (
                      <Div className="flex flex-col gap-1.5">
                        <Span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          {t("selector.sortThen")}
                        </Span>
                        <Div className="flex flex-wrap gap-1">
                          {getSecondarySortOptions(sortBy)
                            .filter((option) =>
                              profile.sortFields.includes(option.value),
                            )
                            .map((option) => (
                              <Button
                                key={option.value}
                                type="button"
                                variant={
                                  sortBy2 === option.value
                                    ? "default"
                                    : "outline"
                                }
                                size="sm"
                                aria-pressed={sortBy2 === option.value}
                                data-testid={`model-selector-sort-secondary-${option.value}`}
                                className="h-7 text-xs gap-1"
                                onClick={() =>
                                  handleSecondarySortClick(option.value)
                                }
                                disabled={readOnly}
                              >
                                {t(option.label)}
                                {sortBy2 === option.value &&
                                  (sortDirection2 === ModelSortDirection.ASC ? (
                                    <ArrowUp className="h-3 w-3" />
                                  ) : (
                                    <ArrowDown className="h-3 w-3" />
                                  ))}
                              </Button>
                            ))}
                        </Div>
                      </Div>
                    )}
                  </PopoverContent>
                </Popover>
              )}
            </Div>

            {profile.voiceFilters && (
              <VoiceFilterBar
                languages={voiceLanguages}
                language={voiceLanguage}
                onLanguageChange={setVoiceLanguage}
                gender={voiceGender}
                onGenderChange={setVoiceGender}
                locale={locale}
                disabled={readOnly}
              />
            )}

            {/* Row 2: active filter + sort chips (only when any are active) */}
            {activeFilterChips.length > 0 && (
              <Div className="flex items-center gap-1.5 flex-wrap">
                {activeFilterChips.map((chip) => (
                  <Div
                    key={chip.key}
                    className="flex items-center gap-1 h-6 px-2 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs font-medium"
                  >
                    <Span>{chip.label}</Span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 hover:bg-primary/20 rounded-sm ml-0.5"
                      onClick={chip.onRemove}
                      disabled={readOnly}
                    >
                      <X className="h-2.5 w-2.5" />
                    </Button>
                  </Div>
                ))}
              </Div>
            )}
          </Div>
        )}

        {/* Models list */}
        {leadingRows}
        <Div className="flex flex-col gap-3">
          {listTitle && hasDisplayModels && (
            <Span className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {listTitle}
            </Span>
          )}
          {isChatList && (hasDisplayModels || searchExtraModels.length > 0) && (
            <ChatPriceComparisonNote locale={locale} />
          )}
          {!hasDisplayModels ? (
            leadingRows ? null : (
              <Div className="p-4 text-center text-sm text-muted-foreground border rounded-lg">
                {searchQuery.trim()
                  ? t("selector.noSearchResults", { query: searchQuery.trim() })
                  : profile.voiceFilters
                    ? t("kind.noVoices")
                    : t("selector.noMatchingModels")}
              </Div>
            )
          ) : (
            <Div className="flex flex-col gap-4">
              {Object.entries(displayModels).map(
                ([groupLabel, groupModels]) => {
                  const models = groupModels;

                  // Separate legacy and non-legacy models. Admin rows group by
                  // name, so a legacy provider alias (e.g. a Claude Code id)
                  // stays a chip on its live sibling's row instead of hiding.
                  const liveNames = new Set(
                    models.filter((m) => !isLegacyModel(m)).map((m) => m.name),
                  );
                  const isHiddenLegacy = (
                    model: AnyModelOptionWithVision,
                  ): boolean =>
                    isLegacyModel(model) &&
                    (!isAdmin || !liveNames.has(model.name));
                  const nonLegacyModels = models.filter(
                    (model) => !isHiddenLegacy(model),
                  );
                  const legacyModels = models.filter(isHiddenLegacy);

                  const showingLegacy = showLegacyByGroup[groupLabel] ?? false;
                  const visibleModels = showingLegacy
                    ? models
                    : nonLegacyModels;

                  // Find provider icon by matching group label against modelProviders
                  const providerEntry = Object.values(modelProviders).find(
                    (p) => p.name === groupLabel,
                  );

                  return (
                    <Div key={groupLabel} className="flex flex-col gap-1.5">
                      {groupLabel !== "" && (
                        <Div className="flex items-center gap-2 px-1 pt-1">
                          {providerEntry && (
                            <Icon
                              icon={providerEntry.icon}
                              className="h-3.5 w-3.5 text-muted-foreground"
                            />
                          )}
                          {/* Group labels are names (makers like xAI or
                              Hexgrad, filter tiers): shown in their own
                              casing. Forced uppercase plus tracking broke
                              brand spelling and spaced letters apart. */}
                          <Span className="text-xs font-semibold text-muted-foreground">
                            {groupLabel}
                          </Span>
                          <Span className="text-[11px] tabular-nums text-muted-foreground/60">
                            {visibleModels.length}
                          </Span>
                        </Div>
                      )}
                      <Div className="flex flex-col gap-1.5">
                        {renderModelRows(visibleModels, false)}

                        {/* Show Legacy Models Button */}
                        {legacyModels.length > 0 && !showingLegacy && (
                          <Div
                            className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed cursor-pointer transition-all hover:bg-muted/50 hover:border-primary/30 text-muted-foreground hover:text-foreground"
                            onClick={() => {
                              setShowLegacyByGroup((prev) => ({
                                ...prev,
                                [groupLabel]: true,
                              }));
                            }}
                          >
                            <ChevronRight className="h-4 w-4" />
                            <Span className="text-sm font-medium">
                              {t("selector.showLegacyModels", {
                                count: legacyModels.length,
                              })}
                            </Span>
                          </Div>
                        )}
                      </Div>
                    </Div>
                  );
                },
              )}
            </Div>
          )}

          {/* Search extras: models matching search but outside active filters */}
          {searchExtraModels.length > 0 && (
            <Div className="flex flex-col gap-2 mt-2">
              <Div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-muted/20 border border-dashed border-border/50">
                <Span className="text-xs font-semibold text-muted-foreground">
                  {t("selector.searchExtrasGroup")}
                </Span>
              </Div>
              <Div className="flex flex-col gap-2">
                {renderModelRows(searchExtraModels, true)}
              </Div>
            </Div>
          )}
        </Div>
      </Div>
    </TooltipProvider>
  );
}

/** Card line for a saved pick that cannot run in its slot (no substitute). */
const UNSERVABLE_PICK_MESSAGE_KEY = {
  noRoute: "selector.pickCannotRun.noRoute",
  lacksImage: "selector.pickCannotRun.lacksImage",
  lacksVideo: "selector.pickCannotRun.lacksVideo",
  lacksAudio: "selector.pickCannotRun.lacksAudio",
  lacksRole: "selector.pickCannotRun.lacksRole",
} as const satisfies Record<
  Exclude<UnservablePickReason, "retired" | "providerPaused">,
  string
>;

/** The reason line for a saved pick that cannot run, in the viewer's locale. */
function unservablePickMessage(
  pick: UnservableManualPick,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
  locale: CountryLanguage,
): string {
  if (pick.reason === "retired") {
    const modelId = pick.model.id;
    return (
      freeOfferEndedMessage(modelId, locale, pick.ended) ??
      streamTranslation.scopedT(locale).t("errors.modelRetired", {
        model: pick.model.name,
      })
    );
  }
  return pick.reason === "providerPaused"
    ? modelPausedMessage(pick.until, locale)
    : t(UNSERVABLE_PICK_MESSAGE_KEY[pick.reason]);
}

export interface ModelSelectorTriggerProps {
  /** Current model selection (the chosen value) */
  modelSelection: AnyRoleSelection | null | undefined;
  /** Character/skill's model selection (for CHARACTER_BASED fallback display) */
  characterModelSelection?: AnyRoleSelection;
  /** Where the inherited model comes from; shown when nothing is picked here. */
  inheritedFrom?: Exclude<MediaModelSource, "favorite">;
  /** When set, resolve best model from this role set instead of LLM models */
  allowedRoles?: ModelRole[];
  /**
   * When set, only show models whose `inputs` array includes ALL of these modalities.
   * Use for vision-bridge (requiredInputs={["image"]}) to filter LLMs to vision-capable ones.
   */
  requiredInputs?: Modality[];
  /**
   * Platform-level default model selection (for roles that have a system default,
   * e.g. TTS → Nova, STT → Whisper, image-gen → DALL-E 3).
   * When `modelSelection` is null and this is provided, shows the default model
   * with a "Default" badge instead of showing `placeholder`.
   */
  defaultModelSelection?: AnyRoleSelection;
  /** Placeholder text shown when no model is selected (e.g. "Inherit from skill", "System default") */
  placeholder: string;
  /** Click handler - opens the inline panel. Omit for read-only. */
  onClick?: () => void;
  locale: CountryLanguage;
  user: JwtPayloadType;
  /** Optional className applied to the model name text */
  nameClassName?: string;
}

/**
 * Collapsed model selector trigger card.
 * Shows the currently-selected (or inherited) model with icon, name, provider, and price badge.
 * Clicking opens the full inline ModelSelector panel.
 */
export function ModelSelectorTrigger({
  modelSelection,
  characterModelSelection,
  inheritedFrom,
  allowedRoles,
  defaultModelSelection,
  placeholder,
  onClick,
  locale,
  user,
  nameClassName,
}: ModelSelectorTriggerProps): JSX.Element {
  const availability = useProviderAvailability();
  const { t } = scopedTranslation.scopedT(locale);
  const viewerIsOwner = isOwnerViewer(user);

  // Resolve the best model to display
  const resolvedModel = useMemo((): AnyModelOptionWithVision | null => {
    const effectiveSelection =
      modelSelection ??
      characterModelSelection ??
      defaultModelSelection ??
      null;
    if (!effectiveSelection) {
      return null;
    }
    const roles: ModelRole[] = allowedRoles ?? ["llm"];
    return getBestModelByRoleDispatch(
      effectiveSelection,
      roles,
      user,
      availability,
    );
  }, [
    modelSelection,
    characterModelSelection,
    defaultModelSelection,
    allowedRoles,
    user,
    availability,
  ]);

  const unservablePick = useMemo(
    () =>
      unservableManualPick(
        modelSelection ??
          characterModelSelection ??
          defaultModelSelection ??
          null,
        resolvedModel,
        allowedRoles ?? ["llm"],
        availability,
        user,
      ),
    [
      modelSelection,
      characterModelSelection,
      defaultModelSelection,
      resolvedModel,
      allowedRoles,
      availability,
      user,
    ],
  );

  const inheritedLabel = inheritedFrom && !modelSelection && (
    <Div className="w-full text-xs text-muted-foreground">
      {t(INHERITED_LABEL_KEYS[inheritedFrom])}
    </Div>
  );

  const isClickable = !!onClick;
  const isUnavailable =
    resolvedModel !== null && !isProviderAvailable(resolvedModel, availability);

  return (
    <Div
      onClick={isClickable ? onClick : undefined}
      className={cn(
        "flex items-center gap-2.5 p-2.5 rounded-lg border transition-all",
        isClickable &&
          "cursor-pointer hover:bg-muted/50 hover:border-primary/30",
        !isClickable && "cursor-default",
      )}
    >
      {resolvedModel ? (
        <>
          <Div className="flex-1 min-w-0">
            <Div className="flex items-center gap-1.5">
              <Div
                className={cn(
                  "w-4 h-4 rounded flex items-center justify-center shrink-0",
                  isUnavailable ? "bg-muted/30" : "bg-muted",
                )}
              >
                <Icon
                  icon={resolvedModel.icon}
                  className={cn(
                    "h-3 w-3",
                    isUnavailable && "text-muted-foreground",
                  )}
                />
              </Div>
              <Span
                className={cn(
                  "text-sm font-medium truncate",
                  isUnavailable && "text-muted-foreground",
                  nameClassName,
                )}
              >
                {resolvedModel.name}
              </Span>
              {isUnavailable && (
                <Badge
                  variant="outline"
                  className="text-[9px] h-4 px-1.5 shrink-0 border-amber-400/50 text-warning"
                >
                  <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                  {t("selector.setupRequired")}
                </Badge>
              )}
            </Div>
            {/* Wraps in narrow cards (2-up grid on a phone): the price
                drops to its own line instead of spilling past the border. */}
            <Div className="flex min-w-0 flex-wrap items-center gap-x-1">
              {inheritedLabel}
              <Span className="text-xs text-muted-foreground">
                {modelProviders[resolvedModel.provider]?.name ??
                  resolvedModel.provider}
              </Span>
              {!isUnavailable && (
                <>
                  <Span
                    aria-hidden
                    className="text-xs text-muted-foreground/50"
                  >
                    {
                      // oxlint-disable-next-line i18n/no-literal-string
                      "·"
                    }
                  </Span>
                  <ModelCreditDisplay
                    modelId={resolvedModel.id}
                    modelOption={
                      getOwnerChatPriceRoute(
                        resolvedModel.id,
                        user,
                        availability,
                      ) ?? resolvedModel
                    }
                    variant="text"
                    perAnswer
                    className="text-xs text-muted-foreground"
                    locale={locale}
                    viewerIsOwner={viewerIsOwner}
                  />
                </>
              )}
            </Div>
          </Div>
          <Div className="flex items-center gap-1.5 shrink-0">
            {!isUnavailable && (
              <VoiceSampleButton voiceId={resolvedModel.id} locale={locale} />
            )}
            {isClickable && (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </Div>
        </>
      ) : unservablePick ? (
        <>
          <Div className="flex-1 min-w-0">
            <Div className="flex items-center gap-1.5">
              <Div className="w-4 h-4 rounded flex items-center justify-center shrink-0 bg-muted/30">
                <Icon
                  icon={unservablePick.model.icon}
                  className="h-3 w-3 text-muted-foreground"
                />
              </Div>
              <Span
                className={cn(
                  "text-sm font-medium truncate text-muted-foreground line-through decoration-warning/60",
                  nameClassName,
                )}
              >
                {unservablePick.model.name}
              </Span>
            </Div>
            {inheritedLabel}
            <Span className="flex items-start gap-1 text-xs text-warning">
              <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
              {unservablePickMessage(unservablePick, t, locale)}
            </Span>
          </Div>
          {isClickable && (
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </>
      ) : (
        <>
          <Div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-muted/50">
            <Filter className="h-4 w-4 text-muted-foreground" />
          </Div>
          <Div className="flex-1 min-w-0">
            <Span className="text-sm text-muted-foreground">{placeholder}</Span>
          </Div>
          {isClickable && (
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </>
      )}
    </Div>
  );
}
