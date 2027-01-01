/**
 * Chat Settings Widget
 * Custom widget for the settings POST endpoint, plus standalone reusable components.
 *
 * - ChatSettingsWidget: Full settings panel rendered via customWidgetObject
 * - CompactTriggerEdit: Reusable conversation length slider
 * - SettingsModelSelectorsSection: Model selector grid for all 9 model slots
 */

"use client";
import { buildFolderUrl } from "next-vibe/agent/chat/folders/navigation";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getDefaultTimezone } from "next-vibe/core/i18n/core/localization-utils";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { ScheduleAutocomplete } from "next-vibe/tasks/cron/[id]/widget/schedule-autocomplete";
import taskExecuteEndpoints from "next-vibe/tasks/execute/definition";
import { TASK_WATCHDOG_CONFIG } from "next-vibe/tasks/watchdog/config";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { Bot } from "next-vibe/ui/components/icons/Bot";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Coins } from "next-vibe/ui/components/icons/Coins";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Globe } from "next-vibe/ui/components/icons/Globe";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Moon } from "next-vibe/ui/components/icons/Moon";
import { Play } from "next-vibe/ui/components/icons/Play";
import { Input } from "next-vibe/ui/components/input";
import { Link } from "next-vibe/ui/components/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { Textarea } from "next-vibe/ui/components/textarea";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "next-vibe/ui/components/toggle-group";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useRouter } from "next-vibe/ui/hooks/use-navigation";
import { AdminRecordContext } from "next-vibe/unified-ui/_shared/admin-record-context";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type { JSX, ReactNode } from "react";
import { useCallback, useContext, useMemo, useState } from "react";

import { creditPolicyReason } from "@/credits/anti-farming/reason";
import { formatCreditPrice } from "@/products/credit-money";

import {
  type ChatModelId,
  type ChatModelSelection,
  getChatModelById,
  MAX_COMPACT_TRIGGER,
} from "../../ai-stream/models";
import {
  COMPACT_TRIGGER,
  COMPACT_TRIGGER_MIN,
  getModelCompactTriggerCap,
} from "../../ai-stream/repository/run-state/constants";
import { OutOfCreditsCard } from "../../ai-stream/stream/widget/out-of-credits-card";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { useProviderAvailability } from "../../availability/env-availability-store";
import cortexDreamDefinitions from "../../cortex/dream/definition";
import { MemoryRunReceipt } from "../../cortex/dream/receipt";
import { SpeechLanguageSelect } from "../../media/shared/speech-language-select";
import { TurnCreditLimitInput } from "../../media/shared/turn-credit-limit-input";
import { formatContextWindow } from "../../models/limits/context-window";
import { ViewerModelCreditDisplay } from "../../models/widget/model-credit-display";
import { DEFAULT_SKILLS } from "../../skills/config";
import { getBestChatModelForFavorite } from "../../skills/favorites/[id]/definition";
import { useFavoriteCreate } from "../../skills/favorites/create/hooks";
import type { FavoriteCard } from "../../skills/favorites/definition";
import favoritesEndpoint from "../../skills/favorites/definition";
import { FavoriteSelectProvider } from "../../skills/favorites/favorite-select-context";
import { useChatFavorites } from "../../skills/favorites/hooks/hooks";
import { scopedTranslation as skillsScopedTranslation } from "../../skills/i18n";
import { pickSkillVariant } from "../../skills/variants/pick-variant";
import { getSkillVariantLabel } from "../../skills/variants/variant-label";
import {
  SearchProvider,
  SearchProviderOptions,
} from "../../tools/web-search/enum";
import { scopedTranslation as searchScopedTranslation } from "../../tools/web-search/i18n";
import { parseSkillId } from "../slugify";
import { CodingAgentRow } from "./coding-agent-row";
import { turnStepLimitSchema } from "./constants";
import type {
  ChatSettingsUpdateRequestOutput,
  PulseSessionCost,
} from "./definition";
import definition from "./definition";
import {
  DetailsDisplaySelectableDB,
  DetailsDisplaySelectableOptions,
  normalizeDetailsDisplay,
} from "./enum";
import { useChatSettings } from "./hooks";
import { scopedTranslation } from "./i18n";
import {
  AUTOPILOT_DEFAULT_SCHEDULE,
  AUTOPILOT_MAX_TURNS,
  DREAM_CADENCES,
  DREAM_DEFAULT_SCHEDULE,
  dreamCadenceOf,
  dreamScheduleFor,
  generateRandomAutopilotSchedule,
  MAMA_DEFAULT_SCHEDULE,
  PULSE_MIN_INTERVAL_MINUTES,
} from "./pulse/constants";
import { TokenSlider } from "./token-slider";

/**
 * Per-run credit cap the task guard enforces on every background session
 * (db-writer/credits.ts -> TaskGuard). A session is many model steps, each
 * resending the growing context, so the per-message price of the model says
 * little about what one session costs: show the session limits instead.
 */
const PULSE_SESSION_CAP_CREDITS =
  TASK_WATCHDOG_CONFIG.budgetDefaults.perTaskCredits;

const STEP = 1_000;

/**
 * Highest compact trigger the runtime will use for the resolved model:
 * 70% of its window, lower on slow routes (getModelCompactTriggerCap, the
 * same rule as stream setup).
 * Falls back to characterModelSelection when favoriteModelSelection is null/undefined,
 * then to MAX_COMPACT_TRIGGER (largest model in the catalog) when no model is resolvable.
 */
function selectedModelTriggerCap(
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  modelSelection: ChatModelSelection | ChatModelId | null | undefined,
  characterModelSelection?: ChatModelSelection | null,
): number {
  if (typeof modelSelection === "string") {
    return getModelCompactTriggerCap(getChatModelById(modelSelection));
  }

  // Use the same resolution logic as getBestModelForFavorite:
  // favorite override → character default → MAX_COMPACT_TRIGGER
  const best = getBestChatModelForFavorite(
    modelSelection ?? null,
    characterModelSelection ?? undefined,
    user,
    availability,
  );
  return best ? getModelCompactTriggerCap(best) : MAX_COMPACT_TRIGGER;
}

// ---------------------------------------------------------------------------
// Props for the edit component
// ---------------------------------------------------------------------------

export interface CompactTriggerEditProps {
  /** Current stored value (null = use default) */
  value: number | null | undefined;
  /** Called when user changes the value. null = reset to default */
  onChange: (value: number | null) => void;
  /**
   * Favorite's own model selection override - used to cap the slider.
   * When null/undefined, falls back to characterModelSelection.
   */
  modelSelection?: ChatModelSelection | ChatModelId | null;
  /**
   * Skill's model selection - fallback when favoriteModelSelection is null.
   * Ensures the slider cap reflects the actual resolved model.
   */
  characterModelSelection?: ChatModelSelection | null;
  /**
   * Value used when nothing is stored: the skill's own compact trigger
   * (coding skills keep far more history), else COMPACT_TRIGGER.
   */
  defaultValue?: number | null;
  /** Optional sub-label shown in the header (e.g. "Override for this slot") */
  label?: ReactNode;
  className?: string;
  /** User payload for admin-only model filtering */
  user: JwtPayloadType;
  /** Locale for translations */
  locale: CountryLanguage;
}

// ---------------------------------------------------------------------------
// Edit component
// ---------------------------------------------------------------------------

export function CompactTriggerEdit({
  value,
  onChange,
  modelSelection,
  characterModelSelection,
  defaultValue,
  label,
  className,
  user,
  locale,
}: CompactTriggerEditProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const availability = useProviderAvailability();
  const modelCap = useMemo(
    () =>
      selectedModelTriggerCap(
        user,
        availability,
        modelSelection,
        characterModelSelection,
      ),
    [modelSelection, characterModelSelection, user, availability],
  );

  const fallbackValue = defaultValue ?? COMPACT_TRIGGER;
  const effectiveValue = value ?? fallbackValue;
  // Always keep the stored value within the model's actual cap
  const cappedValue = Math.min(effectiveValue, modelCap);
  const isDefault =
    value === null || value === undefined || value === fallbackValue;

  return (
    <TokenSlider
      icon={<MessageSquare className="h-4 w-4 text-primary flex-shrink-0" />}
      title={t("post.conversationLength.title")}
      label={label}
      info={{
        title: t("post.conversationLength.tooltipTitle"),
        lines: [
          t("post.conversationLength.tooltipBody"),
          t("post.conversationLength.tooltipModelCap").replace(
            "{cap}",
            formatContextWindow(modelCap, locale),
          ),
        ],
      }}
      description={t("post.conversationLength.description")}
      value={cappedValue}
      min={COMPACT_TRIGGER_MIN}
      max={modelCap}
      maxLabel={t("post.conversationLength.modelMax")}
      step={STEP}
      isDefault={isDefault}
      resetValue={Math.min(fallbackValue, modelCap)}
      format={(tokens) => formatContextWindow(tokens, locale)}
      // Dragged back to the default: store nothing, so it falls through.
      onChange={(next) => onChange(next === fallbackValue ? null : next)}
      className={className}
      locale={locale}
    >
      <CostLengthBar value={cappedValue} modelCap={modelCap} locale={locale} />
    </TokenSlider>
  );
}

// ---------------------------------------------------------------------------
// Cost/length trade-off bar
// ---------------------------------------------------------------------------

// Color values for the progress bar (inline style - cannot mix className + style on Div)
const BAR_COLORS = {
  cheap: "#10b981", // emerald-500
  balanced: "#eab308", // yellow-500
  rich: "#f97316", // orange-500
  max: "#ef4444", // red-500
} as const;

function CostLengthBar({
  value,
  modelCap,
  locale,
}: {
  value: number;
  modelCap: number;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const pct = Math.round(
    ((value - COMPACT_TRIGGER_MIN) / (modelCap - COMPACT_TRIGGER_MIN)) * 100,
  );

  // Color logic: green (low cost) → yellow → orange → red (high cost)
  const barBg =
    pct < 30
      ? BAR_COLORS.cheap
      : pct < 60
        ? BAR_COLORS.balanced
        : pct < 85
          ? BAR_COLORS.rich
          : BAR_COLORS.max;

  const barLabel =
    pct < 30
      ? t("post.conversationLength.barCheap")
      : pct < 60
        ? t("post.conversationLength.barBalanced")
        : pct < 85
          ? t("post.conversationLength.barRich")
          : t("post.conversationLength.barMax");

  return (
    <Div className="flex flex-col gap-1">
      <Div className="flex justify-between text-[10px] text-muted-foreground">
        <Span>{`💸 ${t("post.conversationLength.cheaper")}`}</Span>
        <Span className="text-center font-medium text-foreground/70">
          {barLabel}
        </Span>
        <Span>{`💬 ${t("post.conversationLength.longer")}`}</Span>
      </Div>
      <Div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        {/* Inner bar: use style-only (StyleType constraint - no mixing style+className on Div) */}
        <Div
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: "9999px",
            backgroundColor: barBg,
            transition: "width 0.15s ease",
          }}
        />
      </Div>
    </Div>
  );
}

// ---------------------------------------------------------------------------
// Settings Section Card
// ---------------------------------------------------------------------------

function SettingsSection({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <Div className={cn("rounded-xl border bg-card overflow-hidden", className)}>
      <Div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <Div className="flex items-center justify-center rounded-lg bg-primary/10 w-8 h-8 shrink-0">
          {icon}
        </Div>
        <Div className="flex flex-col min-w-0">
          <Span className="text-sm font-semibold">{title}</Span>
          {description && (
            <Span className="text-xs text-muted-foreground">{description}</Span>
          )}
        </Div>
      </Div>
      <Div className="px-4 pb-4 pt-2">{children}</Div>
    </Div>
  );
}

// ---------------------------------------------------------------------------
// Settings Row - inline label + control
// ---------------------------------------------------------------------------

function SettingsRow({
  label,
  description,
  children,
  className,
  stacked = false,
}: {
  label: string;
  description?: string;
  children: ReactNode;
  className?: string;
  stacked?: boolean;
}): JSX.Element {
  if (stacked) {
    return (
      <Div className={cn("flex flex-col gap-1.5 py-2.5", className)}>
        <Span className="text-sm font-medium">{label}</Span>
        {description && (
          <Span className="text-xs text-muted-foreground leading-relaxed">
            {description}
          </Span>
        )}
        {children}
      </Div>
    );
  }
  return (
    <Div
      className={cn(
        "flex items-center justify-between gap-4 py-2.5",
        className,
      )}
    >
      <Div className="flex flex-col min-w-0 flex-1">
        <Span className="text-sm font-medium">{label}</Span>
        {description && (
          <Span className="text-xs text-muted-foreground leading-relaxed">
            {description}
          </Span>
        )}
      </Div>
      <Div className="shrink-0">{children}</Div>
    </Div>
  );
}

// ---------------------------------------------------------------------------
// ChatSettingsWidget - Main custom widget for the settings POST endpoint
// ---------------------------------------------------------------------------

/** Inline failure note for a save or run that did not go through. */
function ErrorNote({ message }: { message: string }): JSX.Element {
  return (
    <Div
      role="alert"
      className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      {message}
    </Div>
  );
}

/**
 * A refused "Run now": a credit refusal (402) gets the out-of-credits card
 * with its way to more credits, like a refused chat send; anything else is
 * the error line.
 */
function RunNowFailure({
  failure,
  locale,
}: {
  failure: ErrorResponseType;
  locale: CountryLanguage;
}): JSX.Element {
  if (
    failure.errorType.errorCode ===
    ErrorResponseTypes.PAYMENT_REQUIRED.errorCode
  ) {
    return (
      <OutOfCreditsCard
        locale={locale}
        isGuest={false}
        reason={creditPolicyReason(failure.errorType.errorKey)}
        allowance={failure.allowance}
        lighterModel={null}
        className="max-w-none"
      />
    );
  }
  return <ErrorNote message={failure.message} />;
}

// ---------------------------------------------------------------------------
// FavSlotCollapsed - compact card showing the selected favorite
// ---------------------------------------------------------------------------

function getVariantLabelForFav(
  item: FavoriteCard,
  locale: CountryLanguage,
): string | null {
  if (item.customVariantName) {
    return item.customVariantName;
  }
  const { skillId: baseSkillId, variantId } = parseSkillId(item.skillId);
  if (!variantId) {
    return null;
  }
  const skill = DEFAULT_SKILLS.find((s) => s.id === baseSkillId);
  const variant = pickSkillVariant(skill?.variants, variantId);
  if (!variant) {
    return null;
  }
  return variant.variantName
    ? getSkillVariantLabel(variant, skillsScopedTranslation.scopedT(locale).t)
    : null;
}

function FavSlotCollapsed({
  fav,
  open,
  onToggleOpen,
  disabled,
  locale,
  placeholder,
  costLabel,
  user,
}: {
  fav: FavoriteCard | null;
  open: boolean;
  onToggleOpen: () => void;
  disabled: boolean;
  locale: CountryLanguage;
  /** Viewer: the owner sees their subscription on subscription routes */
  user: JwtPayloadType;
  placeholder: string;
  /** Replaces the per-message model price (pulse slots: per-session limits) */
  costLabel?: string;
}): JSX.Element {
  const variantLabel = fav ? getVariantLabelForFav(fav, locale) : null;

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        "w-full h-auto whitespace-normal py-2.5 px-3 justify-start gap-3 text-left",
        disabled && "opacity-50 pointer-events-none",
        open && "border-primary/40 bg-primary/5",
      )}
      onClick={onToggleOpen}
      disabled={disabled}
    >
      {fav ? (
        <>
          <Div className="flex items-center justify-center rounded-lg bg-primary/10 w-9 h-9 shrink-0">
            <Icon icon={fav.icon} className="h-5 w-5" />
          </Div>
          <Div className="flex-1 min-w-0">
            <Div className="flex items-center gap-1.5 flex-wrap">
              <Span className="text-sm font-semibold truncate">{fav.name}</Span>
              {variantLabel && (
                <Span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full shrink-0">
                  {variantLabel}
                </Span>
              )}
              {fav.tagline && (
                <Span className="text-xs text-muted-foreground truncate">
                  {fav.tagline}
                </Span>
              )}
            </Div>
            <Div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground mt-0.5">
              {fav.modelIcon && (
                <Icon icon={fav.modelIcon} className="h-3 w-3 shrink-0" />
              )}
              {fav.modelInfo && (
                <Span className="min-w-0 break-words">{fav.modelInfo}</Span>
              )}
              {fav.modelProvider && (
                <>
                  <Div className="h-1 w-1 rounded-full bg-muted-foreground/40 shrink-0" />
                  <Span className="min-w-0 break-words">
                    {fav.modelProvider}
                  </Span>
                </>
              )}
              {costLabel ? (
                <>
                  <Div className="h-1 w-1 rounded-full bg-muted-foreground/40 shrink-0" />
                  <Span className="min-w-0 break-words">{costLabel}</Span>
                </>
              ) : (
                fav.modelId && (
                  <>
                    <Div className="h-1 w-1 rounded-full bg-muted-foreground/40 shrink-0" />
                    <ViewerModelCreditDisplay
                      modelId={fav.modelId}
                      user={user}
                      variant="text"
                      perAnswer
                      className="text-xs text-muted-foreground"
                      locale={locale}
                    />
                  </>
                )
              )}
            </Div>
          </Div>
        </>
      ) : (
        <Span className="text-sm text-muted-foreground flex-1">
          {placeholder}
        </Span>
      )}
      <ChevronDown
        className={cn(
          "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
          open && "rotate-180",
        )}
      />
    </Button>
  );
}

// ---------------------------------------------------------------------------
// PulseFavSlot - collapsible fav picker: compact card + full fav list
// ---------------------------------------------------------------------------

function PulseFavSlot({
  favoriteId,
  onFavoriteChange,
  disabled,
  locale,
  label,
  placeholder,
  defaultSkillId,
  costLabel,
}: {
  favoriteId: string | null;
  onFavoriteChange: (id: string | null) => void;
  disabled: boolean;
  locale: CountryLanguage;
  label: string;
  placeholder: string;
  /** Fallback skill to display when no favorite is selected */
  defaultSkillId: string;
  /** Shown instead of the per-message model price */
  costLabel?: string;
}): JSX.Element {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const [open, setOpen] = useState(false);

  const { favorites } = useChatFavorites(logger, { activeFavoriteId: null });
  const selectedFav = useMemo(
    () => favorites.find((f) => f.id === favoriteId) ?? null,
    [favorites, favoriteId],
  );

  // When no favorite is selected, synthesize a display card from the default skill
  const { t: tSkills } = skillsScopedTranslation.scopedT(locale);
  const displayFav = useMemo((): FavoriteCard | null => {
    if (selectedFav) {
      return selectedFav;
    }
    const skill = DEFAULT_SKILLS.find((s) => s.id === defaultSkillId);
    if (!skill) {
      return null;
    }
    return {
      id: "",
      skillId: skill.id,
      name: tSkills(skill.name),
      tagline: tSkills(skill.tagline),
      description: null,
      icon: skill.icon,
      position: 0,
      activeBadge: null,
      modelId: null,
      modelIcon: "sparkles" as const,
      modelInfo: "",
      modelProvider: "",
      voiceId: null,
      customVariantName: null,
    } satisfies FavoriteCard;
  }, [selectedFav, defaultSkillId, tSkills]);

  const handleSelect = useCallback(
    (item: FavoriteCard) => {
      onFavoriteChange(item.id);
      setOpen(false);
    },
    [onFavoriteChange],
  );

  return (
    <Div className="flex flex-col gap-1.5">
      <Span className="text-sm font-medium">{label}</Span>
      <FavSlotCollapsed
        fav={displayFav}
        open={open}
        onToggleOpen={() => setOpen((v) => !v)}
        disabled={disabled}
        locale={locale}
        placeholder={placeholder}
        costLabel={costLabel}
        user={user}
      />
      {open && (
        <Div className="rounded-xl border overflow-hidden">
          <FavoriteSelectProvider
            onSelectFavorite={handleSelect}
            activeSkillId={selectedFav?.skillId ?? null}
            activeModelId={selectedFav?.modelId ?? null}
            hideChrome
          >
            <EndpointsPage
              logger={logger}
              endpoint={favoritesEndpoint}
              locale={locale}
              user={user}
              platform={platform}
            />
          </FavoriteSelectProvider>
        </Div>
      )}
    </Div>
  );
}

/** What the last charged sessions of a background task really cost. */
function PulseSessionCostLine({
  cost,
  locale,
}: {
  cost: PulseSessionCost | null;
  locale: CountryLanguage;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (!cost) {
    return null;
  }
  const shown = (credits: number): string => formatCreditPrice(credits, locale);
  const last = shown(cost.last);
  return (
    <P className="mt-1.5 text-xs text-muted-foreground">
      {cost.sessions === 1
        ? t("post.pulseCost.last", { last })
        : t("post.pulseCost.average", {
            last,
            average: shown(cost.average),
            sessions: cost.sessions,
          })}
    </P>
  );
}

// ---------------------------------------------------------------------------
// PulseSection component - shared between Dreaming and Autopilot
// ---------------------------------------------------------------------------

interface PulseSectionProps {
  mode: "dreaming" | "autopilot";
  enabled: boolean;
  favoriteId: string | null;
  schedule: string;
  prompt: string | null;
  subFolderId: string | null;
  threadCount: number;
  taskId: string;
  sessionCost: PulseSessionCost | null;
  onToggle: (enabled: boolean) => void;
  onScheduleChange: (schedule: string) => void;
  onFavoriteChange: (favoriteId: string | null) => void;
  onPromptChange: (prompt: string | null) => void;
  locale: CountryLanguage;
}

function PulseSectionDreaming({
  enabled,
  favoriteId,
  schedule,
  prompt,
  subFolderId,
  threadCount,
  taskId,
  sessionCost,
  onToggle,
  onScheduleChange,
  onFavoriteChange,
  onPromptChange,
  locale,
}: Omit<PulseSectionProps, "mode">): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const lastRun = useEndpoint(cortexDreamDefinitions, undefined, logger, user)
    .read?.data?.last;
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const cadence = dreamCadenceOf(schedule);
  const MoreArrow = showMore ? ChevronDown : ChevronRight;

  const folderUrl = subFolderId
    ? buildFolderUrl(locale, DefaultFolderId.BACKGROUND, subFolderId)
    : null;

  const [runError, setRunError] = useState<ErrorResponseType | null>(null);

  const handleRunNow = useCallback(async (): Promise<void> => {
    setIsRunning(true);
    setRunError(null);
    try {
      const result = await apiClient.mutate(
        taskExecuteEndpoints.POST,
        logger,
        user,
        { taskId },
        undefined,
        locale,
      );
      if (!result.success) {
        setRunError(result);
        return;
      }
      if (folderUrl) {
        router.push(folderUrl);
      }
    } finally {
      setIsRunning(false);
    }
  }, [taskId, logger, user, locale, folderUrl, router]);

  return (
    <SettingsSection
      icon={<Moon className="h-4 w-4 text-primary" />}
      title={t("post.dreaming.title")}
      description={t("post.dreaming.description")}
    >
      <SettingsRow label={t("post.dreaming.toggle.label")}>
        <Switch
          checked={enabled}
          onCheckedChange={onToggle}
          aria-label={t("post.dreaming.toggle.label")}
        />
      </SettingsRow>
      <SettingsRow label={t("post.dreaming.schedule.label")} stacked>
        <ToggleGroup
          type="single"
          size="sm"
          value={cadence ?? ""}
          onValueChange={(value) => {
            const next = DREAM_CADENCES.find((entry) => entry === value);
            // A click on the chosen one unselects it: nothing to save.
            if (next && user.id) {
              onScheduleChange(dreamScheduleFor(next, schedule, user.id));
            }
          }}
          disabled={!enabled}
          // The look of the theme switch on the settings page.
          className={cn(
            "inline-flex flex-wrap justify-start self-start rounded-lg border bg-muted/40 p-0.5",
            !enabled && "opacity-50",
          )}
        >
          {DREAM_CADENCES.map((entry) => (
            <ToggleGroupItem
              key={entry}
              value={entry}
              className="h-8 px-3 text-muted-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm"
            >
              <Span className="text-xs font-medium">
                {t(`post.dreaming.schedule.options.${entry}`)}
              </Span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {cadence === null && (
          <Span className="text-xs text-muted-foreground">
            {t("post.dreaming.schedule.own")}
          </Span>
        )}
      </SettingsRow>
      <P className="text-sm text-muted-foreground">
        {sessionCost
          ? t(
              sessionCost.sessions === 1
                ? "post.dreaming.runCost.one"
                : "post.dreaming.runCost.usual",
              {
                credits: formatCreditPrice(sessionCost.usual, locale),
                runs: sessionCost.sessions,
              },
            )
          : t("post.dreaming.runCost.none")}
        {/* With instructions of their own it always runs. */}
        {prompt === null || prompt === t("post.dreaming.prompt.defaultPrompt")
          ? ` ${t("post.dreaming.runCost.onlyNew")}`
          : ""}
      </P>
      <Div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
        <Button
          variant="outline"
          size="sm"
          disabled={!enabled || isRunning}
          onClick={() => void handleRunNow()}
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
          ) : (
            <Play className="h-3.5 w-3.5 mr-1.5" />
          )}
          {t("post.dreaming.runNow")}
        </Button>
        {folderUrl && (
          <Div className="flex items-center gap-2">
            <Link
              href={folderUrl}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              {t("post.dreaming.folderLink")}
            </Link>
            {threadCount > 0 && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0">
                {threadCount}
              </Badge>
            )}
          </Div>
        )}
      </Div>
      {runError && <RunNowFailure failure={runError} locale={locale} />}
      {lastRun ? (
        <Div className="mt-1">
          <MemoryRunReceipt {...lastRun} canUndo />
        </Div>
      ) : (
        // Undefined while it loads: only null means there was no run.
        lastRun === null && (
          <P className="text-sm text-muted-foreground">
            {t("post.dreaming.neverRun")}
          </P>
        )
      )}
      <Button
        type="button"
        variant="link"
        size="unset"
        aria-expanded={showMore}
        onClick={() => setShowMore(!showMore)}
        className="mt-3 gap-1 self-start text-xs font-normal text-muted-foreground"
      >
        <MoreArrow className="h-3.5 w-3.5 shrink-0" />
        {t("post.dreaming.more")}
      </Button>
      {showMore && (
        <Div className="flex flex-col">
          <SettingsRow label={t("post.dreaming.schedule.ownTime")} stacked>
            <ScheduleAutocomplete
              value={schedule}
              onChange={onScheduleChange}
              minIntervalMinutes={PULSE_MIN_INTERVAL_MINUTES}
              disabled={!enabled}
              locale={locale}
            />
          </SettingsRow>
          <Div className="py-1">
            <PulseFavSlot
              favoriteId={favoriteId}
              onFavoriteChange={onFavoriteChange}
              disabled={!enabled}
              locale={locale}
              label={t("post.dreaming.favoriteId.label")}
              placeholder={t("post.dreaming.favoriteId.defaultOption")}
              defaultSkillId="thea-dreamer"
              costLabel={t("post.dreaming.sessionCost", {
                cap: PULSE_SESSION_CAP_CREDITS,
              })}
            />
          </Div>
          <SettingsRow label={t("post.dreaming.prompt.label")} stacked>
            <Textarea
              value={prompt ?? t("post.dreaming.prompt.defaultPrompt")}
              onChange={(e) =>
                onPromptChange(
                  e.target.value.trim() === "" ? null : e.target.value,
                )
              }
              placeholder={t("post.dreaming.prompt.placeholder")}
              disabled={!enabled}
              className="text-sm min-h-[80px] resize-none w-full"
            />
          </SettingsRow>
        </Div>
      )}
    </SettingsSection>
  );
}

function PulseSectionAutopilot({
  enabled,
  favoriteId,
  schedule,
  prompt,
  subFolderId,
  threadCount,
  taskId,
  sessionCost,
  onToggle,
  onScheduleChange,
  onFavoriteChange,
  onPromptChange,
  locale,
}: Omit<PulseSectionProps, "mode">): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);

  const folderUrl = subFolderId
    ? buildFolderUrl(locale, DefaultFolderId.BACKGROUND, subFolderId)
    : null;

  const [runError, setRunError] = useState<ErrorResponseType | null>(null);

  const handleRunNow = useCallback(async (): Promise<void> => {
    setIsRunning(true);
    setRunError(null);
    try {
      const result = await apiClient.mutate(
        taskExecuteEndpoints.POST,
        logger,
        user,
        { taskId },
        undefined,
        locale,
      );
      if (!result.success) {
        setRunError(result);
        return;
      }
      if (folderUrl) {
        router.push(folderUrl);
      }
    } finally {
      setIsRunning(false);
    }
  }, [taskId, logger, user, locale, folderUrl, router]);

  return (
    <SettingsSection
      icon={<Bot className="h-4 w-4 text-primary" />}
      title={t("post.autopilot.title")}
      description={t("post.autopilot.description")}
    >
      <SettingsRow label={t("post.autopilot.toggle.label")}>
        <Switch
          checked={enabled}
          onCheckedChange={onToggle}
          aria-label={t("post.autopilot.toggle.label")}
        />
      </SettingsRow>
      {(folderUrl ?? threadCount > 0) && (
        <Div className="flex items-center gap-2">
          {folderUrl && (
            <Link
              href={folderUrl}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              {t("post.autopilot.folderLink")}
            </Link>
          )}
          {threadCount > 0 && (
            <Badge variant="secondary" className="text-xs px-1.5 py-0">
              {threadCount}
            </Badge>
          )}
        </Div>
      )}
      <SettingsRow label={t("post.autopilot.schedule.label")} stacked>
        <ScheduleAutocomplete
          value={schedule}
          onChange={onScheduleChange}
          minIntervalMinutes={PULSE_MIN_INTERVAL_MINUTES}
          disabled={!enabled}
          locale={locale}
        />
      </SettingsRow>
      <Div className="py-1">
        <PulseFavSlot
          favoriteId={favoriteId}
          onFavoriteChange={onFavoriteChange}
          disabled={!enabled}
          locale={locale}
          label={t("post.autopilot.favoriteId.label")}
          placeholder={t("post.autopilot.favoriteId.defaultOption")}
          defaultSkillId="hermes-autopilot"
          costLabel={t("post.autopilot.sessionCost", {
            steps: AUTOPILOT_MAX_TURNS,
            cap: PULSE_SESSION_CAP_CREDITS,
          })}
        />
        <PulseSessionCostLine cost={sessionCost} locale={locale} />
      </Div>
      <SettingsRow label={t("post.autopilot.prompt.label")} stacked>
        <Textarea
          value={prompt ?? t("post.autopilot.prompt.defaultPrompt")}
          onChange={(e) =>
            onPromptChange(e.target.value.trim() === "" ? null : e.target.value)
          }
          placeholder={t("post.autopilot.prompt.placeholder")}
          disabled={!enabled}
          className="text-sm min-h-[80px] resize-none w-full"
        />
      </SettingsRow>
      <Button
        variant="outline"
        size="sm"
        disabled={!enabled || isRunning}
        onClick={() => void handleRunNow()}
        className="self-start"
      >
        {isRunning ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
        ) : (
          <Play className="h-3.5 w-3.5 mr-1.5" />
        )}
        {t("post.autopilot.runNow")}
      </Button>
      {runError && <RunNowFailure failure={runError} locale={locale} />}
    </SettingsSection>
  );
}

/** Stable global task ID for the mama heartbeat (admin-only, userId=null) */
const MAMA_TASK_ID = "thea-mama";

interface MamaSectionProps {
  enabled: boolean;
  schedule: string;
  prompt: string | null;
  onToggle: (enabled: boolean) => void;
  onScheduleChange: (schedule: string) => void;
  onPromptChange: (prompt: string | null) => void;
  locale: CountryLanguage;
}

function PulseSectionMama({
  enabled,
  schedule,
  prompt,
  onToggle,
  onScheduleChange,
  onPromptChange,
  locale,
}: MamaSectionProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [isRunning, setIsRunning] = useState(false);

  const [runError, setRunError] = useState<ErrorResponseType | null>(null);

  const handleRunNow = useCallback(async (): Promise<void> => {
    setIsRunning(true);
    setRunError(null);
    try {
      const result = await apiClient.mutate(
        taskExecuteEndpoints.POST,
        logger,
        user,
        { taskId: MAMA_TASK_ID },
        undefined,
        locale,
      );
      if (!result.success) {
        setRunError(result);
      }
    } finally {
      setIsRunning(false);
    }
  }, [logger, user, locale]);

  return (
    <SettingsSection
      icon={<Brain className="h-4 w-4 text-primary" />}
      title={t("post.mama.title")}
      description={t("post.mama.description")}
    >
      <SettingsRow label={t("post.mama.toggle.label")}>
        <Switch
          checked={enabled}
          onCheckedChange={onToggle}
          aria-label={t("post.mama.toggle.label")}
        />
      </SettingsRow>
      <SettingsRow label={t("post.mama.schedule.label")} stacked>
        <ScheduleAutocomplete
          value={schedule}
          onChange={onScheduleChange}
          minIntervalMinutes={PULSE_MIN_INTERVAL_MINUTES}
          disabled={!enabled}
          locale={locale}
        />
      </SettingsRow>
      <SettingsRow label={t("post.mama.prompt.label")} stacked>
        <Textarea
          value={prompt ?? t("post.mama.prompt.defaultPrompt")}
          onChange={(e) =>
            onPromptChange(e.target.value.trim() === "" ? null : e.target.value)
          }
          placeholder={t("post.mama.prompt.placeholder")}
          disabled={!enabled}
          className="text-sm min-h-[80px] resize-none w-full"
        />
      </SettingsRow>
      <Button
        variant="outline"
        size="sm"
        disabled={!enabled || isRunning}
        onClick={() => void handleRunNow()}
        className="self-start"
      >
        {isRunning ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
        ) : (
          <Play className="h-3.5 w-3.5 mr-1.5" />
        )}
        {t("post.mama.runNow")}
      </Button>
      {runError && <RunNowFailure failure={runError} locale={locale} />}
    </SettingsSection>
  );
}

interface ChatSettingsWidgetProps {
  field: (typeof definition.POST)["fields"] | (typeof definition.GET)["fields"];
}

export function ChatSettingsWidget({
  field,
}: ChatSettingsWidgetProps): JSX.Element {
  const children = field.children;
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tSearch } = searchScopedTranslation.scopedT(locale);

  const admin = useContext(AdminRecordContext);
  const form = useWidgetForm<typeof definition.GET>();
  const automationOnly = form?.watch("section") === "automation";
  const { settings, isLoading, updateSettings } = useChatSettings(user, logger);
  const { favorites } = useChatFavorites(logger, {
    activeFavoriteId: settings?.activeFavoriteId ?? null,
  });
  const { addFavorite } = useFavoriteCreate(user, logger);

  const [isSaving, setIsSaving] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [stepLimitDraft, setStepLimitDraft] = useState<string | null>(null);

  // Every save goes through here: a failed save rolls the cache back (hook)
  // and shows the reason, never a silent "on".
  const handleUpdate = useCallback(
    async (
      updates: Partial<ChatSettingsUpdateRequestOutput>,
    ): Promise<void> => {
      setIsSaving(true);
      setSaveError(null);
      try {
        const error = await updateSettings(updates);
        if (error) {
          setSaveError(error.message);
        }
      } finally {
        setIsSaving(false);
      }
    },
    [updateSettings],
  );

  /**
   * Ensure a background skill favorite exists when enabling dream/autopilot.
   * Returns the existing or newly created favoriteId.
   */
  const ensureBackgroundFavorite = useCallback(
    async (skillId: string): Promise<string | null> => {
      const existing = favorites.find(
        (f) => parseSkillId(f.skillId).skillId === skillId,
      );
      if (existing) {
        return existing.id;
      }
      const skill = DEFAULT_SKILLS.find((s) => s.id === skillId);
      const defaultVariant =
        skill?.variants.find((v) => v.isDefault) ?? skill?.variants[0];
      return addFavorite({
        skillId,
        icon: skill?.icon,
        modelSelection: defaultVariant?.modelSelection,

        imageVisionModelSelection: defaultVariant?.imageVisionModelSelection,
        videoVisionModelSelection: defaultVariant?.videoVisionModelSelection,
        audioVisionModelSelection: defaultVariant?.audioVisionModelSelection,
      });
    },
    [favorites, addFavorite],
  );

  const handleDreamerToggle = useCallback(
    async (val: boolean): Promise<void> => {
      if (val) {
        const favId = await ensureBackgroundFavorite("thea-dreamer");
        // The settings already hold the person's own default slot.
        const schedule = settings?.dreamerSchedule ?? DREAM_DEFAULT_SCHEDULE;
        await handleUpdate({
          dreamerEnabled: true,
          dreamerSchedule: schedule,
          ...(favId && !settings?.dreamerFavoriteId
            ? { dreamerFavoriteId: favId }
            : {}),
        });
      } else {
        void handleUpdate({ dreamerEnabled: false });
      }
    },
    [
      ensureBackgroundFavorite,
      settings?.dreamerFavoriteId,
      settings?.dreamerSchedule,
      handleUpdate,
    ],
  );

  const handleAutopilotToggle = useCallback(
    async (val: boolean): Promise<void> => {
      if (val) {
        const favId = await ensureBackgroundFavorite("hermes-autopilot");
        // Generate a random schedule on first enable to spread server load
        const schedule =
          settings?.autopilotSchedule ??
          generateRandomAutopilotSchedule(getDefaultTimezone(locale));
        await handleUpdate({
          autopilotEnabled: true,
          autopilotSchedule: schedule,
          ...(favId && !settings?.autopilotFavoriteId
            ? { autopilotFavoriteId: favId }
            : {}),
        });
      } else {
        void handleUpdate({ autopilotEnabled: false });
      }
    },
    [
      ensureBackgroundFavorite,
      settings?.autopilotFavoriteId,
      settings?.autopilotSchedule,
      handleUpdate,
      locale,
    ],
  );

  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);

  if (admin && isAdmin && !settings) {
    if (isLoading || isRetrying) {
      return (
        <Div
          aria-live="polite"
          className="flex items-center justify-center gap-2 py-12"
        >
          <Loader2
            aria-hidden="true"
            className="size-5 animate-spin text-muted-foreground"
          />
          {admin.loadingLabel}
        </Div>
      );
    }
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("get.titleShort")} border={false} />
        <EmptyBlock
          size="page"
          className="w-full max-w-xl rounded-xl border border-border bg-card"
          icon={
            <AlertCircle
              className="size-5 text-destructive"
              aria-hidden="true"
            />
          }
          title={t("get.errors.server.title")}
          message={t("get.errors.server.description")}
          action={{
            label: admin.retryLabel,
            onClick: (): void => {
              setIsRetrying(true);
              void apiClient
                .refetchEndpoint(definition.GET, logger)
                .finally(() => {
                  setIsRetrying(false);
                });
            },
          }}
        />
      </WidgetShell>
    );
  }

  if (isLoading || !settings) {
    return (
      <Div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </Div>
    );
  }

  const stepLimit = turnStepLimitSchema.safeParse(
    Number(stepLimitDraft ?? settings.turnStepLimit),
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          automationOnly ? t("get.automationTitle") : t("post.container.title")
        }
        backButton={<NavigateButtonWidget field={children.backButton} />}
        titleAccessory={
          isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
          ) : undefined
        }
      />
      {saveError && <ErrorNote message={saveError} />}

      {!automationOnly && (
        <Div className="grid gap-3 sm:grid-cols-2">
          <SpeechLanguageSelect
            kind="tts"
            locale={locale}
            language={settings.ttsLanguage}
            onChange={(ttsLanguage) => void handleUpdate({ ttsLanguage })}
            disabled={isSaving}
          />
          <SpeechLanguageSelect
            kind="stt"
            locale={locale}
            language={settings.sttLanguage}
            onChange={(sttLanguage) => void handleUpdate({ sttLanguage })}
            disabled={isSaving}
          />
        </Div>
      )}

      {!automationOnly && !user.isPublic && (
        <SettingsSection
          icon={<Bot className="h-4 w-4 text-primary" />}
          title={t("post.turnStepLimit.label")}
          description={t("post.turnStepLimit.description")}
        >
          <Div className="flex items-center gap-2">
            <Input
              type="text"
              keyboardType="numeric"
              value={stepLimitDraft ?? settings.turnStepLimit.toString()}
              aria-label={t("post.turnStepLimit.label")}
              aria-invalid={!stepLimit.success}
              className="w-20"
              onChangeText={setStepLimitDraft}
            />
            <Button
              type="button"
              size="sm"
              disabled={
                isSaving ||
                !stepLimit.success ||
                stepLimit.data === settings.turnStepLimit
              }
              onClick={() => {
                if (stepLimit.success) {
                  setStepLimitDraft(null);
                  void handleUpdate({ turnStepLimit: stepLimit.data });
                }
              }}
            >
              {t("post.turnStepLimit.save")}
            </Button>
          </Div>
        </SettingsSection>
      )}

      {!automationOnly && !user.isPublic && (
        <SettingsSection
          icon={<Coins className="h-4 w-4 text-primary" />}
          title={t("post.turnCreditLimit.label")}
          description={t("post.turnCreditLimit.description")}
        >
          <TurnCreditLimitInput
            locale={locale}
            value={settings.turnCreditLimit}
            disabled={isSaving}
            onSave={(turnCreditLimit) => void handleUpdate({ turnCreditLimit })}
          />
        </SettingsSection>
      )}

      {/* Thinking + tool calls in the linear chat view */}
      {!automationOnly && (
        <SettingsSection
          icon={<Brain className="h-4 w-4 text-primary" />}
          title={t("post.detailsDisplay.label")}
          description={t("post.detailsDisplay.description")}
        >
          <Select
            value={normalizeDetailsDisplay(settings.detailsDisplay)}
            onValueChange={(value) => {
              const next = DetailsDisplaySelectableDB.find((v) => v === value);
              if (next && next !== settings.detailsDisplay) {
                void handleUpdate({ detailsDisplay: next });
              }
            }}
          >
            <SelectTrigger
              className="w-full sm:w-80 h-8 text-sm"
              aria-label={t("post.detailsDisplay.label")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DetailsDisplaySelectableOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingsSection>
      )}

      {/* Search Provider */}
      {!automationOnly && (
        <SettingsSection
          icon={<Globe className="h-4 w-4 text-primary" />}
          title={t("post.searchProvider.label")}
          description={t("post.searchProvider.description")}
        >
          <SettingsRow label={t("post.searchProvider.label")}>
            <Select
              value={settings.searchProvider ?? SearchProvider.AUTO}
              onValueChange={(value) =>
                void handleUpdate({
                  searchProvider: value,
                })
              }
            >
              <SelectTrigger className="w-full h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SearchProviderOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {tSearch(opt.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsRow>
        </SettingsSection>
      )}

      {!automationOnly && isAdmin && (
        <Div className="overflow-hidden rounded-xl border bg-card">
          <CodingAgentRow />
        </Div>
      )}

      {/* Dreaming - customers only */}
      {!user.isPublic && (
        <PulseSectionDreaming
          enabled={settings.dreamerEnabled ?? false}
          favoriteId={settings.dreamerFavoriteId ?? null}
          schedule={settings.dreamerSchedule ?? DREAM_DEFAULT_SCHEDULE}
          prompt={settings.dreamerPrompt ?? null}
          subFolderId={settings.dreamerSubFolderId ?? null}
          threadCount={settings.dreamerThreadCount ?? 0}
          taskId={settings.dreamerTaskId ?? `dream-${user.id.slice(0, 8)}`}
          sessionCost={settings.dreamerSessionCost}
          onToggle={(val) => void handleDreamerToggle(val)}
          onScheduleChange={(val) =>
            void handleUpdate({ dreamerSchedule: val })
          }
          onFavoriteChange={(val) =>
            void handleUpdate({ dreamerFavoriteId: val })
          }
          onPromptChange={(val) => void handleUpdate({ dreamerPrompt: val })}
          locale={locale}
        />
      )}

      {/* Autopilot - customers only */}
      {!user.isPublic && (
        <PulseSectionAutopilot
          enabled={settings.autopilotEnabled ?? false}
          favoriteId={settings.autopilotFavoriteId ?? null}
          schedule={settings.autopilotSchedule ?? AUTOPILOT_DEFAULT_SCHEDULE}
          prompt={settings.autopilotPrompt ?? null}
          subFolderId={settings.autopilotSubFolderId ?? null}
          threadCount={settings.autopilotThreadCount ?? 0}
          taskId={
            settings.autopilotTaskId ?? `autopilot-${user.id.slice(0, 8)}`
          }
          sessionCost={settings.autopilotSessionCost}
          onToggle={(val) => void handleAutopilotToggle(val)}
          onScheduleChange={(val) =>
            void handleUpdate({ autopilotSchedule: val })
          }
          onFavoriteChange={(val) =>
            void handleUpdate({ autopilotFavoriteId: val })
          }
          onPromptChange={(val) => void handleUpdate({ autopilotPrompt: val })}
          locale={locale}
        />
      )}

      {/* AI Heartbeat (Mama) - admin only */}
      {!automationOnly && isAdmin && (
        <PulseSectionMama
          enabled={settings.mamaEnabled ?? false}
          schedule={settings.mamaSchedule ?? MAMA_DEFAULT_SCHEDULE}
          prompt={settings.mamaPrompt ?? null}
          onToggle={(val) => void handleUpdate({ mamaEnabled: val })}
          onScheduleChange={(val) => void handleUpdate({ mamaSchedule: val })}
          onPromptChange={(val) => void handleUpdate({ mamaPrompt: val })}
          locale={locale}
        />
      )}
    </WidgetShell>
  );
}
