"use client";

/**
 * New-thread empty state: the mode spotlight.
 *
 * Shows where the chat lives, who answers, which mode and model are on, and
 * what each mode is good and weak at, with the covering mode one tap away.
 * Mode switching goes through `ChatSettingsRepositoryClient.selectFavorite`,
 * the same write the chat input selector makes.
 *
 * Details:
 * - The current-mode card shows the variant's advantage AND its disadvantage.
 * - Per-variant copy (one-line description, strength, weakness) comes from the
 *   skill variant data when the variant defines it; the model-keyed
 *   capability text stays as the fallback (`resolveModeCopy`).
 * - No flash of the default companion while settings load: until the selected
 *   skill is known, the card area shows a quiet placeholder.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Coffee } from "next-vibe/ui/components/icons/Coffee";
import { Flame } from "next-vibe/ui/components/icons/Flame";
import { Image as ImageIcon } from "next-vibe/ui/components/icons/Image";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Minus } from "next-vibe/ui/components/icons/Minus";
import { PenTool } from "next-vibe/ui/components/icons/PenTool";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { Terminal } from "next-vibe/ui/components/icons/Terminal";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { Span } from "next-vibe/ui/components/span";
import { H1, P } from "next-vibe/ui/components/typography";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX, ReactNode, RefObject } from "react";
import { lazy, Suspense, useId, useRef, useState } from "react";

import type { DefaultFolderId } from "../../../../../core/execution-context";
import {
  ChatModelId,
  type ChatModelOption,
  getBestChatModel,
  getChatModelById,
} from "../../../../ai-stream/models";
import { ChatPriceProvider } from "../../../../ai-stream/stream/widget/selector/chat-price-provider";
import { useProviderAvailability } from "../../../../availability/env-availability-store";
import { isUncensoredContent } from "../../../../models/uncensored-consent/constants";
import {
  AnswerEstimate,
  ChatPriceComparisonNote,
} from "../../../../models/widget/model-credit-display";
import {
  COMPANION_SKILLS,
  DEFAULT_SKILLS,
  type Skill,
  type SkillVariant,
} from "../../../../skills/config";
import { NO_SKILL_ID } from "../../../../skills/constants";
import { ModelSelectionType } from "../../../../skills/enum";
import type { FavoriteCard } from "../../../../skills/favorites/definition";
import { useChatFavorites } from "../../../../skills/favorites/hooks/hooks";
import { resolveUserSkillVariants } from "../../../../skills/favorites/user-skill-variants";
import {
  scopedTranslation as skillsScopedTranslation,
  type SkillsT,
} from "../../../../skills/i18n";
import { getSkillVariantLabel } from "../../../../skills/variants/variant-label";
import { getDefaultFolderConfig } from "../../../config";
import { useModelSelectorState } from "../../../hooks/model-selector-state";
import { useChatSettings } from "../../../settings/hooks";
import { ChatSettingsRepositoryClient } from "../../../settings/repository-client";
import { formatSkillId, parseSkillId } from "../../../slugify";
import { scopedTranslation, type ThreadsT } from "../../i18n";

/** Loaded on first open: the create form is heavy and most visits never add a mode. */
const AddModeDialog = lazy(() =>
  import("./add-mode-dialog").then((mod) => ({ default: mod.AddModeDialog })),
);

/* ========================================================================== *
 * CAPABILITIES
 * What each model is actually for. Keyed by the model a mode resolves to, so
 * it holds across every companion and skill that uses the same model.
 * ========================================================================== */

type Use =
  | "everyday"
  | "politics"
  | "security"
  | "writing"
  | "images"
  | "classic"
  | "bold"
  | "general";

const USE_BY_MODEL: Partial<Record<ChatModelId, Use>> = {
  [ChatModelId.DEEPSEEK_V4_1_FLASH_1214]: "everyday",
  [ChatModelId.KIMI_K3]: "everyday",
  // The one model that answers politics straight.
  [ChatModelId.UNCENSORED_LM_V1_2]: "politics",
  // Uncensored, but built for security work. Guarded on politics.
  [ChatModelId.GLM_5_3_UNCENSORED]: "security",
  // Hacker Lite: the same security mode on a cheaper model.
  [ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED]: "security",
  [ChatModelId.CLAUDE_SONNET_5_6]: "writing",
  [ChatModelId.CLAUDE_OPUS_5_6]: "writing",
  [ChatModelId.GEMINI_4_ARGON]: "images",
  [ChatModelId.GPT_6_1_TERRA]: "classic",
  [ChatModelId.GROK_4_7]: "bold",
};

const USE_ICON: Record<Use, IconComponent> = {
  everyday: Coffee,
  // Same flame as the Uncensored skill everywhere else on the site
  politics: Flame,
  security: Terminal,
  writing: PenTool,
  images: ImageIcon,
  classic: Sparkles,
  bold: Zap,
  general: MessageSquare,
};

/** Good/weak lines read as sentences, like the mode descriptions. */
function asSentence(text: string): string {
  const trimmed = text.trim();
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Use icons stay neutral; color is reserved for state (hover, focus, selected). */
const USE_CHIP_CLASS = "bg-muted text-foreground/80 dark:bg-foreground/10";

/**
 * The mode that covers what the active mode is weak at: politics for every
 * guarded model, and the tool-capable mode when the politics model is active.
 */
function fixFor(
  modes: ModeView[],
  active: ModeView,
): { mode: ModeView; kind: "complex" | "politics" } | null {
  const { skillId, variantId } = parseSkillId(active.composite);
  const isCompanionUncensored =
    variantId === "uncensored" &&
    COMPANION_SKILLS.some((skill) => skill.id === skillId);
  const needsTools = active.use === "politics" || isCompanionUncensored;
  const mode = isCompanionUncensored
    ? modes.find(
        (candidate) =>
          candidate.use === "security" &&
          parseSkillId(candidate.composite).variantId === "hacker",
      )
    : active.use === "politics"
      ? (modeForUse(modes, "writing") ?? modeForUse(modes, "everyday"))
      : modes.find(
          (candidate) =>
            candidate.use === "politics" && candidate.favoriteId !== null,
        );
  return mode && mode.variantId !== active.variantId
    ? { mode, kind: needsTools ? "complex" : "politics" }
    : null;
}

/* ========================================================================== *
 * VIEW MODEL
 * ========================================================================== */

interface ModeView {
  variantId: string;
  /** `skill__variant`, the id selectFavorite writes into settings. */
  composite: string;
  name: string;
  modelId: ChatModelId | null;
  modelName: string | null;
  modelIcon: IconKey | null;
  use: Use;
  /** Variant's own one-liner, when the skill data defines one. */
  summary: string | null;
  /** What this mode is good at: variant data first, model-keyed fallback. */
  good: string;
  /** What this mode is weak at: variant data first, model-keyed fallback. */
  weak: string;
  isDefault: boolean;
  isActive: boolean;
  /** Set for the user's own modes (a favorite with its own model). */
  favoriteId: string | null;
}

interface CompanionView {
  kind: "companion";
  name: string;
  /** The skill's own one-line description. */
  tagline: string;
  icon: IconKey;
  /** Saved favorite order when present, otherwise the skill's variant order. */
  modes: ModeView[];
  active: ModeView;
  hasVariantChoices: boolean;
}

type SkillView = CompanionView | { kind: "none" } | { kind: "custom" };

interface CompanionOption {
  id: string;
  name: string;
  tagline: string;
  icon: IconKey;
  /** Has a mode that answers politics straight. */
  hasPolitics: boolean;
}

interface FolderView {
  icon: IconKey;
  label: string;
  note: string;
  tone: string;
}

/**
 * The model a variant really runs for this user. Same resolver the favorites
 * path uses, so the name shown here is the name the chat input will show.
 */
function resolveVariantModel(
  variant: SkillVariant,
  user: ReturnType<typeof useWidgetUser>,
  availability: ReturnType<typeof useProviderAvailability>,
): ChatModelOption | null {
  const best = getBestChatModel(variant.modelSelection, user, availability);
  if (best) {
    return best;
  }
  return variant.modelSelection.selectionType === ModelSelectionType.MANUAL
    ? getChatModelById(variant.modelSelection.manualModelId)
    : null;
}

interface ModeCopy {
  summary: string | null;
  good: string;
  weak: string;
}

/**
 * Copy for one mode. The skill variant's own description / strength /
 * weakness win when present (skill data is the source of truth); otherwise
 * the capability text keyed by the model the variant resolves to.
 */
function resolveModeCopy(params: {
  variant: SkillVariant;
  use: Use;
  t: ThreadsT;
  tSkills: SkillsT;
}): ModeCopy {
  const { variant, use, t, tSkills } = params;
  return {
    summary: variant.description ? tSkills(variant.description) : null,
    good: variant.strength
      ? tSkills(variant.strength)
      : t(`widget.emptyState.use.${use}.good`),
    weak: variant.weakness
      ? tSkills(variant.weakness)
      : t(`widget.emptyState.use.${use}.weak`),
  };
}

function buildModes(params: {
  skill: Skill;
  activeVariantId: string | null;
  t: ThreadsT;
  tSkills: SkillsT;
  user: ReturnType<typeof useWidgetUser>;
  availability: ReturnType<typeof useProviderAvailability>;
}): ModeView[] {
  const { skill, activeVariantId, t, tSkills, user, availability } = params;
  const defaultId =
    skill.variants.find((v) => v.isDefault)?.id ?? skill.variants[0]?.id;
  const activeId =
    activeVariantId !== null &&
    skill.variants.some((v) => v.id === activeVariantId)
      ? activeVariantId
      : defaultId;
  return skill.variants.map((variant) => {
    const model = resolveVariantModel(variant, user, availability);
    const isDefault = variant.id === defaultId;
    const known = model ? USE_BY_MODEL[model.id] : undefined;
    const use: Use = known ?? (isDefault ? "everyday" : "general");
    return {
      variantId: variant.id,
      composite: formatSkillId(skill.id, variant.id),
      name: getSkillVariantLabel(variant, tSkills),
      modelId: model?.id ?? null,
      modelName: model?.name ?? null,
      modelIcon: model?.icon ?? null,
      use,
      ...resolveModeCopy({ variant, use, t, tSkills }),
      isDefault,
      isActive: variant.id === activeId,
      favoriteId: null,
    };
  });
}

/**
 * The modes the user really has for this skill, from the shared resolver
 * (their favorites in their order and names; the skill's default variants
 * only when they hold none yet).
 */
function buildUserModes(params: {
  skill: Skill;
  favorites: readonly FavoriteCard[];
  activeFavoriteId: string | null;
  activeVariantId: string | null;
  activeModelId: ChatModelId | null;
  t: ThreadsT;
  tSkills: SkillsT;
  user: ReturnType<typeof useWidgetUser>;
  availability: ReturnType<typeof useProviderAvailability>;
}): ModeView[] {
  const {
    skill,
    favorites,
    activeFavoriteId,
    activeVariantId,
    activeModelId,
    t,
    tSkills,
    user,
    availability,
  } = params;
  const entries = resolveUserSkillVariants({
    skillId: skill.id,
    variants: skill.variants,
    favorites,
  });
  if (entries.every((e) => e.favorite === null)) {
    return buildModes({
      skill,
      activeVariantId,
      t,
      tSkills,
      user,
      availability,
    });
  }
  const defaultId =
    skill.variants.find((v) => v.isDefault)?.id ?? skill.variants[0]?.id;
  const modes: ModeView[] = entries.map(({ favorite, variant, customName }) => {
    const stockModel = resolveVariantModel(variant, user, availability);
    const model = favorite
      ? favorite.modelId
        ? getChatModelById(favorite.modelId)
        : null
      : stockModel;
    const ownMode =
      favorite !== null &&
      (customName !== null || (model !== null && model.id !== stockModel?.id));
    const isDefault = variant.id === defaultId && !ownMode;
    const known = model ? USE_BY_MODEL[model.id] : undefined;
    const use: Use = known ?? (isDefault ? "everyday" : "general");
    return {
      variantId: favorite ? `favorite:${favorite.id}` : variant.id,
      composite: favorite?.skillId ?? formatSkillId(skill.id, variant.id),
      name:
        customName ??
        favorite?.variantName ??
        getSkillVariantLabel(variant, tSkills),
      modelId: model?.id ?? null,
      modelName: favorite?.modelInfo ?? model?.name ?? null,
      modelIcon: model?.icon ?? null,
      use,
      ...resolveModeCopy({ variant, use, t, tSkills }),
      ...(ownMode
        ? {
            summary: t("widget.emptyState.spotlight.addMode.personalSummary", {
              mode: getSkillVariantLabel(variant, tSkills),
            }),
            good: t(`widget.emptyState.use.${use}.good`),
            weak: t(`widget.emptyState.use.${use}.weak`),
          }
        : {}),
      isDefault,
      isActive:
        favorite !== null &&
        activeFavoriteId !== null &&
        (favorite.id === activeFavoriteId ||
          favorite.rowId === activeFavoriteId),
      favoriteId: favorite?.id ?? null,
    };
  });
  if (!modes.some((m) => m.isActive)) {
    const matchingVariant = modes.filter(
      (m) =>
        activeVariantId !== null &&
        parseSkillId(m.composite).variantId === activeVariantId,
    );
    const fallback =
      matchingVariant.find((m) => m.modelId === activeModelId) ??
      matchingVariant[0] ??
      modes.find((m) => m.isDefault) ??
      modes[0];
    return modes.map((m) => ({ ...m, isActive: m === fallback }));
  }
  return modes;
}

/**
 * The mode that answers now, and the modes to choose from. A model picked
 * without a saved mode (a model link, "use without saving") can belong to no
 * mode of the companion: then the card names that model and marks no mode.
 */
function resolveActiveMode(params: {
  modes: ModeView[];
  /** The favorite in use, null when the model was picked on its own. */
  activeFavoriteId: string | null;
  /** The skill as sent with the next message. */
  selectedSkillId: string;
  activeModel: ChatModelOption | null;
  t: ThreadsT;
}): { modes: ModeView[]; active: ModeView | null } {
  const { modes, activeFavoriteId, selectedSkillId, activeModel, t } = params;
  const marked = modes.find((m) => m.isActive) ?? modes[0] ?? null;
  if (
    !marked ||
    !activeModel ||
    marked.modelId === activeModel.id ||
    (activeFavoriteId !== null && marked.favoriteId !== null)
  ) {
    return { modes, active: marked };
  }
  const { variantId } = parseSkillId(selectedSkillId);
  // Without a variant in the skill, the model alone names the mode.
  const byModel =
    variantId === null
      ? modes.find((m) => m.modelId === activeModel.id)
      : undefined;
  if (byModel) {
    return {
      modes: modes.map((m) => ({ ...m, isActive: m === byModel })),
      active: { ...byModel, isActive: true },
    };
  }
  const use: Use = USE_BY_MODEL[activeModel.id] ?? "general";
  return {
    modes: modes.map((m) => ({ ...m, isActive: false })),
    active: {
      variantId: activeModel.id,
      composite: selectedSkillId,
      name: activeModel.name,
      modelId: activeModel.id,
      modelName: activeModel.name,
      modelIcon: activeModel.icon,
      use,
      summary: null,
      good: t(`widget.emptyState.use.${use}.good`),
      weak: t(`widget.emptyState.use.${use}.weak`),
      isDefault: false,
      isActive: true,
      favoriteId: null,
    },
  };
}

/** The mode to route a use to: the default for everyday, else the first match. */
function modeForUse(modes: ModeView[], use: Use): ModeView | null {
  if (use === "everyday") {
    return modes.find((m) => m.isDefault) ?? null;
  }
  return modes.find((m) => m.use === use) ?? null;
}

/* ========================================================================== *
 * SHARED ATOMS
 * ========================================================================== */

const FOLDER_TONES: Record<string, string> = {
  sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  purple: "bg-purple-500/10 text-purple-700 dark:text-purple-300",
  teal: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  blue: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  green: "bg-green-500/10 text-green-700 dark:text-green-300",
  indigo: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
};

/** Shared interaction states: keyboard ring, press feedback, no motion if asked. */
const INTERACTIVE =
  "cursor-pointer outline-none transition-[background-color,border-color,box-shadow,transform,color] duration-150 focus-visible:ring-2 focus-visible:ring-foreground/80 focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-[0.985] disabled:cursor-not-allowed";

const HEADING =
  "text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-[2rem] sm:leading-[1.15] lg:text-[2rem] [@media(max-height:760px)]:sm:text-2xl [@media(max-height:760px)]:lg:text-2xl";

/** Where this chat lives. Informational: tinted glyph and text, not a pill. */
function FolderPill({ folder }: { folder: FolderView }): JSX.Element {
  return (
    <Div className="inline-flex min-w-0 max-w-full items-center gap-2 py-1 text-xs">
      <Span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
          folder.tone,
        )}
      >
        <Icon icon={folder.icon} className="h-3 w-3" />
      </Span>
      <Span className="shrink-0 font-semibold text-foreground">
        {folder.label}
      </Span>
      <Span
        aria-hidden="true"
        className="h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50"
      />
      <Span className="min-w-0 truncate text-foreground/70">{folder.note}</Span>
    </Div>
  );
}

/**
 * Who answers. A real control: opens the same companion and model selector
 * as the chat input, so it looks like one (border, chevron).
 */
function CompanionChip({
  name,
  icon,
  label,
}: {
  name: string;
  icon: IconKey;
  label: string;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      aria-label={label}
      onClick={() =>
        useModelSelectorState.getState().setModelSelectorOpen(true)
      }
      className={cn(
        "h-8 max-w-full gap-2 rounded-full border border-foreground/20 bg-card pl-2.5 pr-2 text-sm font-semibold text-foreground shadow-xs hover:border-foreground/40 hover:bg-accent",
        INTERACTIVE,
      )}
    >
      <Icon
        icon={icon}
        className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
      />
      <Span className="truncate">{name}</Span>
      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
    </Button>
  );
}

/** What a mode is for, as a neutral icon tile. */
function UseChip({
  use,
  size = "md",
}: {
  use: Use;
  size?: "md" | "lg";
}): JSX.Element {
  const UseIcon = USE_ICON[use];
  return (
    <Span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl",
        size === "lg" ? "h-11 w-11" : "h-9 w-9",
        USE_CHIP_CLASS,
      )}
    >
      <UseIcon className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} />
    </Span>
  );
}

/** The model a mode runs, with its brand mark. */
function ModelLine({
  mode,
  t,
  className,
  estimate,
}: {
  mode: ModeView;
  t: ThreadsT;
  className?: string;
  /** What an answer costs, behind the name in the same line. */
  estimate?: ReactNode;
}): JSX.Element {
  return (
    <Span className={cn("inline-flex min-w-0 items-center gap-1", className)}>
      {mode.modelIcon ? (
        <Icon icon={mode.modelIcon} className="h-3.5 w-3.5 shrink-0" />
      ) : null}
      <Span className="min-w-0 break-words">
        {mode.modelName ?? t("widget.emptyState.mode.autoModel")}
        {estimate}
      </Span>
    </Span>
  );
}

/** Good at / weak at: the honest two-liner. */
function GoodWeak({
  mode,
  t,
  weakAction,
}: {
  mode: ModeView;
  t: ThreadsT;
  /** Inline fix for the weak spot, e.g. a link to the mode that covers it. */
  weakAction?: ReactNode;
}): JSX.Element {
  return (
    <Div className="grid gap-2 text-sm">
      <Span className="flex items-start gap-2">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <Span className="min-w-0 text-foreground">
          <Span className="mr-1 font-semibold">
            {t("widget.emptyState.mode.goodAt")}
          </Span>
          {asSentence(mode.good)}
        </Span>
      </Span>
      <Span className="flex items-start gap-2">
        <Minus className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <Span className="min-w-0 text-foreground">
          <Span className="mr-1 font-semibold">
            {t("widget.emptyState.mode.weakAt")}
          </Span>
          <Span>{asSentence(mode.weak)}</Span>
          {weakAction ? (
            // Own line, aligned with the text above it
            <Span className="-ml-1 mt-1.5 flex">{weakAction}</Span>
          ) : null}
        </Span>
      </Span>
    </Div>
  );
}

/** The one style for "take me somewhere": bold label plus arrow, no box. */
function ActionLink({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      onClick={onClick}
      className={cn(
        "group inline-flex h-auto gap-1.5 rounded-md px-1 py-0.5 text-sm font-semibold text-foreground hover:bg-transparent hover:text-foreground",
        INTERACTIVE,
        "motion-safe:active:scale-100",
      )}
    >
      {icon}
      <Span className="underline decoration-foreground/0 underline-offset-4 transition-colors group-hover:decoration-foreground/50">
        {label}
      </Span>
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
    </Button>
  );
}

function SwitchCompanionLink({
  t,
  companion,
  onSelect,
}: {
  t: ThreadsT;
  companion: CompanionOption;
  onSelect: (skillId: string) => void;
}): JSX.Element {
  return (
    <ActionLink
      label={t("widget.emptyState.single.action", {
        companion: companion.name,
      })}
      icon={<Icon icon={companion.icon} className="h-4 w-4" />}
      onClick={() => onSelect(companion.id)}
    />
  );
}

/**
 * Inner scroll. The chat input floats over the bottom of this area, so a
 * spacer keeps content clear of it. Content is anchored to a fixed top offset,
 * so switching modes or companions never moves the headline.
 */
function Shell({
  bottomPadding,
  scrollRef,
  children,
}: {
  bottomPadding: number;
  scrollRef: RefObject<DivRefObject | null>;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      ref={scrollRef}
      // Phone: the top bar floats over this area, so content fades out under
      // it instead of colliding with the buttons when scrolled.
      className="h-full min-h-0 overflow-y-auto overscroll-contain [scrollbar-gutter:stable_both-edges] max-sm:[-webkit-mask-image:linear-gradient(to_bottom,transparent_3.5rem,black_4.1rem)] max-sm:[mask-image:linear-gradient(to_bottom,transparent_3.5rem,black_4.1rem)]"
    >
      <Div className="flex min-h-full flex-col">
        {/* Gutters mirror the chat input wrapper so edges line up exactly. */}
        <Div className="mx-auto w-full max-w-3xl px-3 pb-6 pt-[4.5rem] sm:px-4 sm:pb-10 sm:pt-[max(2.5rem,9vh)] md:px-8 lg:px-10 [@media(max-height:760px)]:pb-4 [@media(max-height:760px)]:pt-6">
          {/* The mode cards show the price of the message typed below. */}
          <ChatPriceProvider enabled>{children}</ChatPriceProvider>
        </Div>
        {/* Clears the floating chat input (height is dynamic). */}
        <Div style={{ height: bottomPadding + 16, flexShrink: 0 }} />
      </Div>
    </Div>
  );
}

/** No companion chosen yet (NO_SKILL). */
function CompanionPicker({
  companions,
  t,
  onSelect,
  plainModelName,
}: {
  companions: CompanionOption[];
  t: ThreadsT;
  onSelect: (skillId: string) => void;
  plainModelName: string | null;
}): JSX.Element {
  return (
    <Div className="flex flex-col items-center text-center">
      <H1 className={cn("mt-4", HEADING)}>
        {t("widget.emptyState.companion.title")}
      </H1>
      <P className="mt-2 max-w-lg text-balance text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
        {t("widget.emptyState.companion.subtitle")}
      </P>
      <Div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {companions.map((c) => (
          <Button
            key={c.id}
            type="button"
            variant="ghost"
            size="unset"
            onClick={() => onSelect(c.id)}
            className={cn(
              "group h-auto w-full items-center gap-3 whitespace-normal rounded-2xl border border-border bg-card p-4 text-left font-normal shadow-xs hover:border-foreground/25 hover:bg-card hover:shadow-md",
              INTERACTIVE,
            )}
          >
            <Span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon icon={c.icon} className="h-5 w-5" />
            </Span>
            <Span className="flex min-w-0 flex-1 flex-col">
              <Span className="truncate text-[15px] font-semibold text-foreground">
                {c.name}
              </Span>
              <Span className="line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
                {c.tagline}
              </Span>
            </Span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground" />
          </Button>
        ))}
      </Div>
      <P className="mt-4 text-sm text-muted-foreground">
        {plainModelName
          ? t("widget.emptyState.companion.skipModel", {
              model: plainModelName,
            })
          : t("widget.emptyState.companion.skip")}
      </P>
    </Div>
  );
}

/** A user-made skill we hold no variant data for. Honest and brief. */
function CustomSkillNote({ t }: { t: ThreadsT }): JSX.Element {
  return (
    <Div className="flex flex-col items-center text-center">
      <H1 className={HEADING}>{t("widget.emptyState.custom.title")}</H1>
      <P className="mt-2 max-w-md text-balance text-sm leading-relaxed text-muted-foreground">
        {t("widget.emptyState.custom.subtitle")}
      </P>
    </Div>
  );
}

/** Heading block: who answers, then the headline. */
function CompanionHeading({
  t,
  view,
  title,
  subtitle,
}: {
  t: ThreadsT;
  view: CompanionView;
  title: string;
  subtitle: string;
}): JSX.Element {
  return (
    <Div className="flex flex-col items-center text-center">
      <CompanionChip
        name={view.name}
        icon={view.icon}
        label={t("widget.emptyState.changeCompanion", { name: view.name })}
      />
      <H1 className={cn("mt-4", HEADING)}>{title}</H1>
      <P className="mt-2 max-w-2xl text-balance text-sm leading-relaxed text-muted-foreground sm:text-[15px] [@media(max-height:700px)]:hidden">
        {subtitle}
      </P>
    </Div>
  );
}

/** The one model a single-mode skill runs, named first. */
function SingleModelCard({
  t,
  view,
  footer,
}: {
  t: ThreadsT;
  view: CompanionView;
  footer: ReactNode;
}): JSX.Element {
  return (
    <Div className="w-full overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm">
      <Div className="p-4 sm:p-5">
        <Div className="flex items-center gap-3">
          <UseChip use={view.active.use} size="lg" />
          <Div className="flex min-w-0 flex-1 flex-col">
            <Span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {t("widget.emptyState.spotlight.runsOn")}
            </Span>
            <ModelLine
              mode={view.active}
              t={t}
              className="text-base font-semibold text-foreground"
            />
          </Div>
        </Div>
        <Div className="mt-3 sm:mt-4">
          <GoodWeak mode={view.active} t={t} />
        </Div>
      </Div>
      {footer}
    </Div>
  );
}

/* ========================================================================== *
 * SPOTLIGHT
 * The mode that answers now, honestly labelled: its model and what it is weak
 * at, with a link to the mode that covers it. Underneath, every mode by its
 * real variant name, in the user's saved order, one tap away.
 * ========================================================================== */

interface SpotlightBodyProps {
  t: ThreadsT;
  locale: CountryLanguage;
  view: CompanionView;
  fallbackCompanion: CompanionOption | null;
  onSelectMode: (mode: ModeView) => void;
  onSelectCompanion: (skillId: string) => void;
  onAddMode: () => void;
}

/**
 * Last cell of the mode grid: add a mode of your own. Same shape as a mode
 * row (marker column, icon tile, two lines) so it fills an odd grid's blank
 * cell cleanly, styled like a mode row with muted text: it is an action, not a mode.
 */
function AddModeTile({
  t,
  span,
  onClick,
}: {
  t: ThreadsT;
  span: boolean;
  onClick: () => void;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      onClick={onClick}
      className={cn(
        "group h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-xl border border-transparent px-2 py-1.5 text-left font-normal hover:bg-foreground/[0.04] dark:hover:bg-foreground/[0.06]",
        span && "sm:col-span-2",
        INTERACTIVE,
      )}
    >
      {/* Keeps the icon column aligned with the radio rows above. */}
      <Span aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
      <Span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${USE_CHIP_CLASS} transition-colors group-hover:text-foreground`}
      >
        <Plus className="h-4 w-4" />
      </Span>
      <Span className="flex min-w-0 flex-1 flex-col self-start">
        <Span className="text-sm font-semibold text-foreground/80 group-hover:text-foreground">
          {t("widget.emptyState.spotlight.addMode.title")}
        </Span>
        <Span className="line-clamp-2 text-xs text-muted-foreground">
          {t("widget.emptyState.spotlight.addMode.subtitle")}
        </Span>
      </Span>
    </Button>
  );
}

function SpotlightBody({
  t,
  locale,
  view,
  fallbackCompanion,
  onSelectMode,
  onSelectCompanion,
  onAddMode,
}: SpotlightBodyProps): JSX.Element {
  const priceId = useId();
  const user = useWidgetUser();
  const { active } = view;
  const single = view.modes.length === 1 && !view.hasVariantChoices;
  const fix = fixFor(view.modes, active);

  return (
    <Div className="flex flex-col items-center">
      <CompanionHeading
        t={t}
        view={view}
        title={
          single
            ? t("widget.emptyState.single.title", { name: view.name })
            : t("widget.emptyState.spotlight.title", { name: view.name })
        }
        subtitle={
          single ? view.tagline : t("widget.emptyState.spotlight.subtitle")
        }
      />

      {single ? (
        <Div className="mt-6 w-full sm:mt-7 [@media(max-height:760px)]:mt-4">
          <SingleModelCard
            t={t}
            view={view}
            footer={
              fallbackCompanion ? (
                <Div className="border-t border-border/70 px-4 py-3 sm:px-5">
                  <Span className="-ml-1 flex">
                    <SwitchCompanionLink
                      t={t}
                      companion={fallbackCompanion}
                      onSelect={onSelectCompanion}
                    />
                  </Span>
                </Div>
              ) : null
            }
          />
        </Div>
      ) : (
        <Div className="mt-6 w-full overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm sm:mt-7 [@media(max-height:760px)]:mt-4">
          {/* The mode that will answer, and what it is not for. */}
          <Div className="p-4 sm:p-5">
            {/* Name, model and summary sit on the selected row below; this
                block only says what the current mode is good and weak at. */}
            <Span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {t("widget.emptyState.spotlight.now", { mode: active.name })}
            </Span>
            <Div className="mt-2.5">
              <GoodWeak
                mode={active}
                t={t}
                weakAction={
                  fix ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="unset"
                      onClick={() => onSelectMode(fix.mode)}
                      className={cn(
                        "group -my-0.5 inline-flex h-auto gap-1 rounded-md px-1 py-0.5 align-baseline text-sm font-semibold text-foreground underline decoration-foreground/30 underline-offset-4 hover:bg-transparent hover:decoration-foreground",
                        INTERACTIVE,
                        "motion-safe:active:scale-100",
                      )}
                    >
                      {t(`widget.emptyState.spotlight.fix.${fix.kind}`, {
                        mode: fix.mode.name,
                      })}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </Button>
                  ) : undefined
                }
              />
            </Div>
          </Div>

          <Div className="border-t border-border/70 bg-muted/30 p-2.5 sm:p-3 dark:bg-muted/15">
            <Div className="flex flex-col gap-1 px-1.5 pt-1">
              <Span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {t("widget.emptyState.spotlight.allModes")}
              </Span>
              {view.modes.some((mode) => mode.modelId) && (
                <ChatPriceComparisonNote locale={locale} />
              )}
            </Div>
            <Div
              aria-label={t("widget.emptyState.spotlight.allModes")}
              className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2"
            >
              {view.modes.map((m) => (
                <Button
                  key={m.variantId}
                  type="button"
                  aria-current={m.isActive ? "true" : undefined}
                  variant="ghost"
                  size="unset"
                  aria-label={`${m.name}, ${m.modelName ?? m.name}. ${m.summary ?? m.good}`}
                  aria-describedby={
                    m.modelId ? `${priceId}-${m.variantId}` : undefined
                  }
                  onClick={() => {
                    if (!m.isActive) {
                      onSelectMode(m);
                    }
                  }}
                  className={cn(
                    "group h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-xl border px-2 py-1.5 text-left font-normal",
                    INTERACTIVE,
                    m.isActive
                      ? "cursor-default border-primary/50 bg-primary/[0.07] hover:bg-primary/[0.07] motion-safe:active:scale-100 dark:border-primary/60 dark:bg-primary/[0.12] dark:hover:bg-primary/[0.12]"
                      : "border-transparent hover:bg-foreground/[0.05] dark:hover:bg-foreground/[0.07]",
                  )}
                >
                  {/* Radio marker: this is a choice, not a link. */}
                  <Span
                    aria-hidden="true"
                    className={cn(
                      "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                      m.isActive
                        ? "border-primary"
                        : "border-foreground/30 group-hover:border-foreground/60 group-focus-visible:border-foreground/60",
                    )}
                  >
                    {m.isActive ? (
                      <Span className="h-2 w-2 rounded-full bg-primary" />
                    ) : null}
                  </Span>
                  <UseChip use={m.use} />
                  {/* Starts at the top, so that names stay level when only
                      one of two neighbours needs another line. */}
                  <Span className="flex min-w-0 flex-1 flex-col self-start">
                    <Span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                      <Span className="max-w-full break-words text-sm font-semibold text-foreground">
                        {m.name}
                      </Span>
                      {isUncensoredContent(
                        getChatModelById(m.modelId)?.content,
                      ) ? (
                        <Span className="shrink-0 rounded-full bg-rose-500/12 px-1.5 py-px text-[10px] font-bold tracking-wide text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                          {t("widget.emptyState.spotlight.adultsOnly")}
                        </Span>
                      ) : null}
                    </Span>
                    <ModelLine
                      mode={m}
                      t={t}
                      className="text-[11px] text-muted-foreground"
                      estimate={
                        m.modelId && (
                          <AnswerEstimate
                            id={`${priceId}-${m.variantId}`}
                            modelId={m.modelId}
                            locale={locale}
                            user={user}
                          />
                        )
                      }
                    />
                    <Span className="line-clamp-2 text-xs text-muted-foreground">
                      {m.summary ?? m.good}
                    </Span>
                  </Span>
                </Button>
              ))}
              {/* Fills an odd grid's blank cell; spans both columns when
                  the modes already fill every row. */}
              <AddModeTile
                t={t}
                span={view.modes.length % 2 === 0}
                onClick={onAddMode}
              />
            </Div>
          </Div>
        </Div>
      )}
    </Div>
  );
}

/**
 * Holds the layout while settings load, so nothing jumps and no companion is
 * shown before we know which one (if any) the user picked.
 */
function LoadingPlaceholder(): JSX.Element {
  return (
    <Div
      aria-hidden="true"
      className="mt-4 flex w-full flex-col items-center [@media(max-height:760px)]:mt-3"
    >
      <Div className="h-8 w-28 rounded-full bg-muted motion-safe:animate-pulse" />
      <Div className="mt-4 h-8 w-3/5 max-w-md rounded-lg bg-muted motion-safe:animate-pulse sm:h-10" />
      <Div className="mt-6 h-56 w-full rounded-2xl border border-border bg-card/60 sm:mt-7" />
    </Div>
  );
}

/**
 * The companion the "switch to" link offers: the user's own companion first
 * (the top-most companion in their favorites, which holds their order for
 * guests and signed-in users alike), else the first companion with a mode
 * for politics. So a Hermes user sees "Switch to Hermes", never Thea.
 */
function pickSwitchCompanion(params: {
  companions: CompanionOption[];
  /** Favorite skill ids (composites allowed), in the user's order. */
  favoriteSkillIds: string[];
  currentSkillId: string;
}): CompanionOption | null {
  const { companions, favoriteSkillIds, currentSkillId } = params;
  for (const favoriteSkillId of favoriteSkillIds) {
    const baseId = parseSkillId(favoriteSkillId).skillId;
    if (baseId === currentSkillId) {
      continue;
    }
    const own = companions.find((c) => c.id === baseId);
    if (own) {
      return own;
    }
  }
  return (
    companions.find((c) => c.id !== currentSkillId && c.hasPolitics) ?? null
  );
}

/* ========================================================================== *
 * ENTRY
 * ========================================================================== */

interface SpotlightEmptyStateProps {
  locale: CountryLanguage;
  /** Selected skill composite from settings; null while settings load. */
  skillId: string | null;
  rootFolderId: DefaultFolderId;
  /** Space the floating chat input covers at the bottom. */
  bottomPadding: number;
}

/**
 * Builds the view model (folder, companion, modes resolved to the real models
 * this user gets, each with its specialty) and wires mode switching through
 * the same `selectFavorite` path the chat input selector uses.
 */
export function SpotlightEmptyState({
  locale,
  skillId,
  rootFolderId,
  bottomPadding,
}: SpotlightEmptyStateProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tSkills } = skillsScopedTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const { favorites, isInitialLoading: favoritesLoading } = useChatFavorites(
    logger,
    { activeFavoriteId: null },
  );
  const { settings, isLoading: settingsLoading } = useChatSettings(
    user,
    logger,
  );
  const scrollRef = useRef<DivRefObject | null>(null);
  const [addModeOpen, setAddModeOpen] = useState(false);
  // The lazy dialog mounts on first open and stays, so closing animates.
  const [addModeMounted, setAddModeMounted] = useState(false);

  // Until settings say which skill is selected, show a placeholder instead of
  // guessing: guessing the default companion flashed Thea's card for people
  // who chose no companion. Once loaded with nothing saved, use the defaults.
  const knownSkillId =
    skillId ?? settings?.selectedSkill ?? (settingsLoading ? null : undefined);
  const effectiveSkillId =
    knownSkillId === undefined
      ? ChatSettingsRepositoryClient.getDefaults(user, availability)
          .selectedSkill
      : knownSkillId;
  const folderConfig = getDefaultFolderConfig(rootFolderId);
  const folder: FolderView = {
    icon: folderConfig?.icon ?? "message-circle",
    label: t(`widget.emptyState.folder.${rootFolderId}.label`),
    note: t(`widget.emptyState.folder.${rootFolderId}.note`),
    tone:
      FOLDER_TONES[folderConfig?.color ?? "blue"] ?? FOLDER_TONES.blue ?? "",
  };
  const parsed =
    effectiveSkillId === null ? null : parseSkillId(effectiveSkillId);
  const skill = DEFAULT_SKILLS.find((s) => s.id === parsed?.skillId);

  if (!parsed || (favoritesLoading && skill && skill.id !== NO_SKILL_ID)) {
    return (
      <Shell bottomPadding={bottomPadding} scrollRef={scrollRef}>
        <Div className="flex flex-col items-center">
          <FolderPill folder={folder} />
          <LoadingPlaceholder />
        </Div>
      </Shell>
    );
  }

  const buildCompanionView = (target: Skill): CompanionView | null => {
    const listed = buildUserModes({
      skill: target,
      favorites,
      activeFavoriteId: settings?.activeFavoriteId ?? null,
      activeVariantId: parsed.variantId,
      activeModelId: settings?.selectedModel ?? null,
      t,
      tSkills,
      user,
      availability,
    });
    const { modes, active } = resolveActiveMode({
      modes: listed,
      activeFavoriteId: settings?.activeFavoriteId ?? null,
      selectedSkillId: formatSkillId(parsed.skillId, parsed.variantId),
      activeModel: settings?.selectedModel
        ? getChatModelById(settings.selectedModel)
        : null,
      t,
    });
    if (!active) {
      return null;
    }
    return {
      kind: "companion",
      name: tSkills(target.name),
      tagline: tSkills(target.tagline),
      icon: target.icon,
      modes,
      active,
      hasVariantChoices: target.variants.length > 1,
    };
  };

  const companionView =
    skill && skill.id !== NO_SKILL_ID ? buildCompanionView(skill) : null;
  const view: SkillView = companionView
    ? companionView
    : parsed.skillId === NO_SKILL_ID || skill
      ? { kind: "none" }
      : { kind: "custom" };

  const companions: CompanionOption[] = COMPANION_SKILLS.map((c) => {
    const modes = buildModes({
      skill: c,
      activeVariantId: null,
      t,
      tSkills,
      user,
      availability,
    });
    return {
      id: c.id,
      name: tSkills(c.name),
      tagline:
        c.id === "thea"
          ? t("widget.emptyState.companion.about.thea")
          : c.id === "hermes"
            ? t("widget.emptyState.companion.about.hermes")
            : tSkills(c.tagline),
      icon: c.icon,
      hasPolitics: modes.some((m) => m.use === "politics"),
    };
  });
  // Wait for favorites so the link never flashes the wrong companion.
  const fallbackCompanion = favoritesLoading
    ? null
    : pickSwitchCompanion({
        companions,
        favoriteSkillIds: favorites
          .toSorted((a, b) => a.position - b.position)
          .map((f) => f.skillId),
        currentSkillId: parsed.skillId,
      });
  const plainModelName = settings?.selectedModel
    ? getChatModelById(settings.selectedModel).name
    : null;

  /**
   * Same write the chat input selector does. Prefer the user's own favorite
   * for this skill+variant (keeps the selector's active badge right); without
   * one, skill and model alone carry the pick.
   */
  const selectMode = (mode: ModeView): void => {
    const favorite = mode.favoriteId
      ? favorites.find((f) => f.id === mode.favoriteId)
      : favorites.find((f) => f.skillId === mode.composite);
    void ChatSettingsRepositoryClient.selectFavorite({
      favoriteId: favorite?.id ?? mode.favoriteId,
      modelId: favorite?.modelId ?? mode.modelId,
      skillId: mode.composite,
      logger,
      locale,
      user,
    });
  };

  const selectCompanion = (id: string): void => {
    const target = DEFAULT_SKILLS.find((s) => s.id === id);
    if (!target) {
      return;
    }
    const modes = buildModes({
      skill: target,
      activeVariantId: null,
      t,
      tSkills,
      user,
      availability,
    });
    const first = modes.find((m) => m.isDefault) ?? modes[0];
    if (first) {
      selectMode(first);
    }
  };

  return (
    <Shell bottomPadding={bottomPadding} scrollRef={scrollRef}>
      <Div className="flex flex-col items-center">
        <FolderPill folder={folder} />
        <Div className="mt-4 w-full [@media(max-height:760px)]:mt-3">
          {view.kind === "companion" ? (
            <SpotlightBody
              t={t}
              locale={locale}
              view={view}
              fallbackCompanion={fallbackCompanion}
              onSelectMode={selectMode}
              onSelectCompanion={selectCompanion}
              onAddMode={() => {
                setAddModeMounted(true);
                setAddModeOpen(true);
              }}
            />
          ) : view.kind === "none" ? (
            <CompanionPicker
              companions={companions}
              t={t}
              onSelect={selectCompanion}
              plainModelName={plainModelName}
            />
          ) : (
            <CustomSkillNote t={t} />
          )}
        </Div>
      </Div>
      {view.kind === "companion" && skill && addModeMounted ? (
        <Suspense fallback={null}>
          <AddModeDialog
            open={addModeOpen}
            onOpenChange={setAddModeOpen}
            locale={locale}
            skillId={view.active.composite}
            companionName={view.name}
            icon={skill.icon}
            voiceModelSelection={
              skill.variants.find(
                (v) => v.id === parseSkillId(view.active.composite).variantId,
              )?.voiceModelSelection ??
              skill.variants.find((v) => v.isDefault)?.voiceModelSelection ??
              null
            }
          />
        </Suspense>
      ) : null}
    </Shell>
  );
}
