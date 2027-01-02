"use client";

import {
  StoredAudio,
  StoredFileLink,
} from "next-vibe/agent/chat/storage/stored-media";
import { withMediaResult } from "next-vibe/agent/media/shared/media-result-view";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Music } from "next-vibe/ui/components/icons/Music";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useMemo, useState } from "react";

import { formatCreditPrice } from "@/products/credit-money";

import { useProviderAvailability } from "../../availability/env-availability-store";
import { resolveMediaSrc } from "../../chat/storage/media-src";
import type { AnyRoleModelSelection } from "../../models/selection/selection";
import { ModelCreditDisplay } from "../../models/widget/model-credit-display";
import {
  ModelSelector,
  ModelSelectorTrigger,
} from "../../models/widget/model-selector";
import { ModelSelectionType } from "../../skills/enum";
import { DEFAULT_MUSIC_GEN_MODEL_SELECTION } from "./constants";
import type definition from "./definition";
import { MusicDuration } from "./enum";
import { scopedTranslation } from "./i18n";
import type { MusicGenModelSelection } from "./models";
import {
  getBestMusicGenModel,
  getMusicGenModelById,
  MusicGenModelId,
} from "./models";
import { getMusicPromptLimit } from "./prompt-limits";

interface CustomWidgetProps {
  field: (typeof definition.POST)["fields"];
}

const DURATION_PRESETS = [
  { label: "Short", sublabel: "~8s", value: MusicDuration.SHORT },
  { label: "Medium", sublabel: "~20s", value: MusicDuration.MEDIUM },
  { label: "Long", sublabel: "~30s", value: MusicDuration.LONG },
] as const;

const STYLE_CHIPS = [
  "Upbeat electronic",
  "Ambient chill",
  "Cinematic orchestra",
  "Lo-fi hip hop",
  "Epic rock",
  "Jazz piano",
  "Deep bass",
  "Acoustic folk",
];

function MusicGenerationContainerView({
  field,
}: CustomWidgetProps): JSX.Element {
  const isSubmitting = useWidgetIsSubmitting();
  const isDisabled = useWidgetDisabled();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const children = field.children;
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [workingSelection, setWorkingSelection] = useState<
    AnyRoleModelSelection | undefined
  >(undefined);
  const availability = useProviderAvailability();

  const currentModelId = form?.watch("model");
  const currentDuration = form?.watch("duration") ?? MusicDuration.MEDIUM;

  const modelSelection = useMemo((): MusicGenModelSelection | undefined => {
    // model is resolved via serverDefault on the field definition
    if (!currentModelId) {
      return undefined;
    }
    return {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: currentModelId,
    };
  }, [currentModelId]);

  const defaultModelSelection = useMemo(():
    | MusicGenModelSelection
    | undefined => {
    const m = getBestMusicGenModel(
      DEFAULT_MUSIC_GEN_MODEL_SELECTION,
      user,
      availability,
    );
    if (!m) {
      return undefined;
    }
    return { selectionType: ModelSelectionType.MANUAL, manualModelId: m.id };
  }, [user, availability]);

  const resolvedModelId =
    currentModelId ??
    (defaultModelSelection?.selectionType === ModelSelectionType.MANUAL
      ? defaultModelSelection.manualModelId
      : undefined);
  const resolvedModel = resolvedModelId
    ? getMusicGenModelById(resolvedModelId)
    : undefined;
  const resolvedAudioBased = resolvedModel;

  // Filter duration presets to only show supported durations
  const availableDurationPresets = DURATION_PRESETS.filter(
    (p) =>
      !resolvedAudioBased?.supportedDurations ||
      resolvedAudioBased.supportedDurations.includes(p.value),
  );

  const appendStyle = (style: string): void => {
    const current = form?.getValues("prompt") ?? "";
    const sep = current.trim().length > 0 ? ", " : "";
    form?.setValue("prompt", `${current}${sep}${style}`);
  };

  if (showModelSelector) {
    return (
      <Div className="flex flex-col gap-4 p-4">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => {
            setShowModelSelector(false);
            setWorkingSelection(undefined);
          }}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <ModelSelector
          allowedRoles={["audio-gen"]}
          modelSelection={workingSelection ?? modelSelection}
          onChange={(sel) => setWorkingSelection(sel ?? undefined)}
          onSelect={(sel) => {
            if (sel !== null) {
              // A filter pick used to be dropped silently, so the default
              // model generated instead of the one the selector showed.
              const pickedId =
                sel.selectionType === ModelSelectionType.MANUAL
                  ? sel.manualModelId
                  : getBestMusicGenModel(sel, user, availability)?.id;
              const modelId = Object.values(MusicGenModelId).find(
                (id) => id === pickedId,
              );
              if (modelId !== undefined) {
                form?.setValue("model", modelId);
              }
            }
            setShowModelSelector(false);
            setWorkingSelection(undefined);
          }}
          locale={locale}
          user={user}
        />
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-0">
      {/* Header */}
      <Div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <Div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Music className="h-3.5 w-3.5 text-primary" />
        </Div>
        <H2 className="border-0 pb-0 text-sm font-semibold">
          {t("post.title")}
        </H2>
      </Div>

      <Div className="flex flex-col gap-4 px-4 pb-4">
        <FormAlertWidget field={{}} />

        {/* Prompt */}
        <Div className="flex flex-col gap-1.5">
          <TextareaFieldWidget
            fieldName="prompt"
            field={{
              ...children.prompt,
              softMaxLength: getMusicPromptLimit(currentModelId),
            }}
          />
          {/* Style chips */}
          <Div className="flex flex-wrap gap-1.5">
            {STYLE_CHIPS.map((style) => (
              <Button
                key={style}
                type="button"
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs rounded-full"
                disabled={isDisabled}
                onClick={() => appendStyle(style)}
              >
                {style}
              </Button>
            ))}
          </Div>
        </Div>

        {/* Duration presets */}
        <Div className="flex flex-col gap-1.5">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("post.duration.label")}
          </Span>
          <Div className="flex gap-2">
            {availableDurationPresets.map((preset) => (
              <Button
                key={preset.value}
                type="button"
                variant={
                  currentDuration === preset.value ? "default" : "outline"
                }
                size="sm"
                className="flex-1 h-auto py-2 flex flex-col gap-0.5"
                disabled={isDisabled}
                onClick={() => form?.setValue("duration", preset.value)}
              >
                <Span className="text-xs font-medium">{preset.label}</Span>
                <Span className="text-xs opacity-70">{preset.sublabel}</Span>
              </Button>
            ))}
          </Div>
        </Div>

        {/* Model selector */}
        <Div className="flex flex-col gap-1.5">
          <Div className="flex items-center justify-between">
            <Span className="text-xs font-medium text-muted-foreground">
              {t("post.model.label")}
            </Span>
            {resolvedModelId && (
              <ModelCreditDisplay
                modelId={resolvedModelId}
                variant="badge"
                badgeVariant="secondary"
                className="text-xs h-5"
                locale={locale}
              />
            )}
          </Div>
          <ModelSelectorTrigger
            modelSelection={modelSelection ?? null}
            allowedRoles={["audio-gen"]}
            defaultModelSelection={defaultModelSelection}
            placeholder={t("post.model.label")}
            onClick={isDisabled ? undefined : () => setShowModelSelector(true)}
            locale={locale}
            user={user}
          />
        </Div>

        {/* Generate button */}
        <Div className="flex gap-2">
          <NavigateButtonWidget field={children.backButton} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: "post.submitButton.text",
              loadingText: "post.submitButton.loadingText",
              icon: "music",
              variant: "primary",
            }}
          />
        </Div>

        {/* Generating state */}
        {isSubmitting && (
          <Div className="flex flex-col items-center justify-center gap-3 py-12 rounded-xl border bg-muted/30">
            <Div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-6 w-6 text-primary animate-spin" />
            </Div>
            <Span className="text-sm text-muted-foreground">
              {t("post.submitButton.loadingText")}
            </Span>
          </Div>
        )}

        {/* Result */}
        {!isSubmitting && result?.audioUrl && (
          <Div className="flex flex-col gap-3">
            {/* Waveform-style player card */}
            <Div className="rounded-xl border bg-gradient-to-br from-primary/5 via-background to-muted/30 p-4 flex flex-col gap-3">
              <Div className="flex items-center gap-3">
                <Div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                  <Music className="h-5 w-5 text-primary" />
                </Div>
                <Div className="flex-1 min-w-0">
                  <Span className="block text-sm font-medium truncate">
                    {resolvedModel?.name ?? "Generated Audio"}
                  </Span>
                  <Span className="block text-xs text-muted-foreground">
                    {DURATION_PRESETS.find((p) => p.value === currentDuration)
                      ?.sublabel ?? ""}{" "}
                    {t("post.separator")}{" "}
                    {result.durationSeconds ? `${result.durationSeconds}s` : ""}
                  </Span>
                </Div>
                <StoredFileLink
                  href={resolveMediaSrc(result.audioUrl)}
                  download="generated-audio.mp3"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </StoredFileLink>
              </Div>
              <StoredAudio
                controls
                src={resolveMediaSrc(result.audioUrl)}
                className="w-full h-10"
              />
            </Div>

            {/* Meta row */}
            <Div className="flex items-center gap-2 flex-wrap">
              {resolvedModel && (
                <Badge variant="secondary" className="text-xs">
                  {resolvedModel.name}
                </Badge>
              )}
              {result.creditCost !== undefined && (
                <Badge variant="outline" className="text-xs">
                  {t("post.response.creditCost")}:{" "}
                  {formatCreditPrice(result.creditCost, locale)}
                </Badge>
              )}
            </Div>
          </Div>
        )}
      </Div>
    </Div>
  );
}

export const MusicGenerationContainer = withMediaResult(
  "audio",
  MusicGenerationContainerView,
);
